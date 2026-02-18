import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { Resend } from 'resend';
import { prisma } from '../utils/database';
import { ApiResponse, LeadData, QuoteData, ContactData } from '../types';
import { formatIST } from '../utils/time';
import { appendLeadToSheet, appendQuoteToSheet, appendContactToSheet } from '../utils/googleSheets';

// Validation rules
export const validateLead = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('mobile').matches(/^[+]?[\d\s-]{10,15}$/).withMessage('Valid mobile number required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('city').optional().trim(),
  body('company').optional().trim(),
];

export const validateQuote = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('phone').matches(/^[+]?[\d\s-]{10,15}$/).withMessage('Valid phone number required'),
  body('email').isEmail().normalizeEmail(),
  body('message').optional().trim(),
  body('productId').optional().isString(),
];

export const validateContact = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail(),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
];

// Send admin email notification
const resend = new Resend(process.env.RESEND_API_KEY);

async function sendAdminEmail(subject: string, htmlContent: string): Promise<void> {
  if (!process.env.RESEND_API_KEY || !process.env.ADMIN_EMAIL) {
    console.log('Email not configured, skipping notification');
    return;
  }

  try {
    await resend.emails.send({
      from: "Senbsen India <onboarding@resend.dev>",
      to: [process.env.ADMIN_EMAIL],
      subject,
      html: htmlContent,
    });
    console.log('Admin email sent successfully');
  } catch (error) {
    console.error('Email send error:', error);
  }
}

// Send WhatsApp message
async function sendWhatsAppMessage(phoneNumber: string, message: string): Promise<void> {
  if (!process.env.WHATSAPP_API_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
    console.log('WhatsApp not configured, skipping message');
    return;
  }

  try {
    // Format phone number for WhatsApp
    let formattedNumber = phoneNumber.replace(/[\s-]/g, '');
    if (!formattedNumber.startsWith('+')) {
      formattedNumber = '+91' + formattedNumber;
    }
    formattedNumber = formattedNumber.replace('+', '');

    const response = await fetch(
      `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: formattedNumber,
          type: "text",
          text: {
            body: message,
          },
        }),
      }
    );

    const result = await response.json();
    console.log('WhatsApp response:', result);
  } catch (error) {
    console.error('WhatsApp send error:', error);
  }
}


export const submitLead = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ error: errors.array()[0].msg });
      return;
    }

    const leadData: LeadData = req.body;

    // Check if email already exists
    if (leadData.email) {
      const existingLead = await prisma.lead.findFirst({
        where: {
          email: leadData.email.trim().toLowerCase(),
        },
      });

      if (existingLead) {
        const createdOnIST = existingLead.createdAt
          ? formatIST(new Date(existingLead.createdAt))
          : null;

        res.status(400).json({
          error: createdOnIST
            ? `Mail is already exist.`
            : 'Mail is already exist.',
        });
        return;
      }
    }

    // Save to database
    const lead = await prisma.lead.create({
      data: {
        name: leadData.name.trim(),
        mobile: leadData.mobile.trim(),
        email: leadData.email?.trim().toLowerCase(),
        city: leadData.city?.trim(),
        company: leadData.company?.trim(),
        source: leadData.source || "promotional_page",
      },
    });

    // Append to Google Sheet
    const leadRow = [
      lead.name,
      lead.mobile,
      lead.email || '',
      lead.city || '',
      lead.company || '',
      lead.source || 'promotional_page',
      formatIST(new Date())
    ];
    try {
      await appendLeadToSheet(leadRow);
    } catch (sheetError) {
      console.error('Failed to append to Google Sheet, but continuing with lead creation:', sheetError);
      // Don't fail the entire request if Google Sheets fails - lead is still saved to database
    }

    // Send admin email
    // const emailHtml = `
    //   <h2>New Lead Received</h2>
    //   <p><strong>Name:</strong> ${leadData.name}</p>
    //   <p><strong>Mobile:</strong> ${leadData.mobile}</p>
    //   <p><strong>City:</strong> ${leadData.city || 'Not provided'}</p>
    //   <p><strong>Company:</strong> ${leadData.company || 'Not provided'}</p>
    //   <p><strong>Email:</strong> ${leadData.email || 'Not provided'}</p>
    //   <p><strong>Source:</strong> ${leadData.source || 'promotional_page'}</p>
    //   <p><strong>Time:</strong> ${formatIST(new Date())}</p>
    // `;

    // sendAdminEmail(`New Lead: ${leadData.name} from ${leadData.city || 'Unknown City'}`, emailHtml);

    // Send WhatsApp auto-reply
    // const whatsappMessage = `Thanks for contacting Senbsen India, ${leadData.name}! Our team will revert you back shortly. For immediate assistance, call us at +91 98765 43210.`;
    // sendWhatsAppMessage(leadData.mobile, whatsappMessage);

    // Send client email
    // if (leadData.email) {
    //   const clientEmailSubject = "Thank you for your inquiry with Senbsen India!";
    //   const clientEmailHtml = `
    //     <h2>Dear ${leadData.name},</h2>
    //     <p>Thank you for reaching out to Senbsen India. We have received your inquiry and our team will be in touch with you shortly to provide full machine details and expert guidance.</p>
    //     <p>In the meantime, feel free to explore more about our products on our website.</p>
    //     <p>Best Regards,<br/>The Senbsen India Team</p>
    //   `;
    //   sendClientEmail(leadData.email, clientEmailSubject, clientEmailHtml);
    // }

    // Send client WhatsApp message
    // if (leadData.mobile) {
    //   const clientWhatsappMessage = `Dear ${leadData.name},\nThank you for contacting Senbsen India! We've received your inquiry and our team will get back to you shortly.`;
    //   sendClientWhatsAppMessage(leadData.mobile, clientWhatsappMessage);
    // }

    res.json({
      success: true,
      message: "Lead submitted successfully",
      id: lead.id
    });
  } catch (error) {
    console.error('Lead submission error:', error);
    res.status(500).json({ error: 'Failed to submit lead' });
  }
};

export const submitQuote = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ error: errors.array()[0].msg });
      return;
    }

    const quoteData: QuoteData = req.body;

    // Save to database
    const quote = await prisma.quoteRequest.create({
      data: {
        name: quoteData.name.trim(),
        phone: quoteData.phone.trim(),
        email: quoteData.email.trim().toLowerCase(),
        message: quoteData.message?.trim(),
        productId: quoteData.productId,
      },
    });

    // Append to Google Sheet
    const quoteRow = [
      quote.name,
      quote.phone,
      quote.email,
      quote.message || '',
      quote.productId || '',
      formatIST(new Date())
    ];
    try {
      await appendQuoteToSheet(quoteRow);
    } catch (sheetError) {
      console.error('Failed to append to Google Sheet, but continuing with quote creation:', sheetError);
      // Don't fail the entire request if Google Sheets fails - quote is still saved to database
    }

    // Send admin email
    const emailHtml = `
      <h2>New Quote Request</h2>
      <p><strong>Name:</strong> ${quoteData.name}</p>
      <p><strong>Phone:</strong> ${quoteData.phone}</p>
      <p><strong>Email:</strong> ${quoteData.email}</p>
      <p><strong>Message:</strong> ${quoteData.message || 'No message'}</p>
      <p><strong>Time:</strong> ${formatIST(new Date())}</p>
    `;

    // await sendAdminEmail(`New Quote Request: ${quoteData.name}`, emailHtml);

    // Send WhatsApp auto-reply
    // const whatsappMessage = `Thanks for requesting a quote, ${quoteData.name}! Our team will revert you back shortly with the best pricing. For immediate assistance, call +91 98765 43210.`;
    // await sendWhatsAppMessage(quoteData.phone, whatsappMessage);

    res.json({
      success: true,
      message: "Quote request submitted",
      id: quote.id
    });
  } catch (error) {
    console.error('Quote submission error:', error);
    res.status(500).json({ error: 'Failed to submit quote request' });
  }
};

export const submitContact = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ error: errors.array()[0].msg });
      return;
    }

    const contactData: ContactData = req.body;

    // Save to database
    const contact = await prisma.contactEnquiry.create({
      data: {
        name: contactData.name.trim(),
        email: contactData.email.trim().toLowerCase(),
        subject: contactData.subject.trim(),
        message: contactData.message.trim(),
      },
    });

    // Append to Google Sheet
    const contactRow = [
      contact.name,
      contact.email,
      contact.subject,
      contact.message,
      formatIST(new Date())
    ];
    try {
      await appendContactToSheet(contactRow);
    } catch (sheetError) {
      console.error('Failed to append to Google Sheet, but continuing with contact creation:', sheetError);
      // Don't fail the entire request if Google Sheets fails - contact is still saved to database
    }

    // Send admin email
    const emailHtml = `
      <h2>New Contact Enquiry</h2>
      <p><strong>Name:</strong> ${contactData.name}</p>
      <p><strong>Email:</strong> ${contactData.email}</p>
      <p><strong>Subject:</strong> ${contactData.subject}</p>
      <p><strong>Message:</strong> ${contactData.message}</p>
      <p><strong>Time:</strong> ${formatIST(new Date())}</p>
    `;

    await sendAdminEmail(`New Contact: ${contactData.subject}`, emailHtml);

    res.json({
      success: true,
      message: "Message sent successfully",
      id: contact.id
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};