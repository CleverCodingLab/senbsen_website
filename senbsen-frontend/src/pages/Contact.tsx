import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Send, CheckCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useSettings } from '@/hooks/useWebsiteData';
import { toast } from '@/hooks/use-toast';
import { contactFormSchema, type ContactFormData } from '@/lib/validations';
import { submitContact } from '@/lib/api';
import heroImage from '@/assets/about-us.webp';
import contactUsImage from '@/assets/contact-us.webp';
import { Seo } from '@/components/seo/Seo';
import { PAGE_SEO } from '@/config/pageSeo';

const Contact = () => {
  const { data: settings } = useSettings();
  const contactInfo = settings?.contactInfo ?? { phones: [], emails: [], address: '', workingHours: '', mapEmbedUrl: '' };
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);

    try {
      const response = await submitContact(data);

      if (response.error) {
        toast({
          title: 'Error',
          description: response.error,
          variant: 'destructive',
        });
      } else {
        setIsSuccess(true);
        toast({
          title: 'Message Sent!',
          description: 'We will get back to you within 24 hours.',
        });

        setTimeout(() => {
          setIsSuccess(false);
          reset();
        }, 3000);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactCards = [
    {
      icon: Phone,
      title: 'Phone',
      content: contactInfo.phones,
      action: (item: string) => `tel:${item.replace(/\s/g, '')}`,
    },
    {
      icon: Mail,
      title: 'Email',
      content: contactInfo.emails,
      action: (item: string) => `mailto:${item}`,
    },
    {
      icon: MapPin,
      title: 'Address',
      content: [contactInfo.address],
      action: () =>
        'https://maps.google.com/?q=' + encodeURIComponent(contactInfo.address),
    },
  ];

  return (
    <main className="min-h-screen">
      <Seo {...PAGE_SEO.contact} />
      {/* Hero Section - same padding & structure as home HeroSection */}
      <section className="relative p-2 md:p-[6px]">
        <div className="relative h-[20vh] min-h-[130px] md:h-[35vh] md:min-h-[280px] w-full overflow-hidden rounded-[2rem] md:rounded-[3rem] border-2 border-border/30">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={heroImage}
              alt="Manufacturing facility"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 hero-overlay" />
          </div>
          {/* Content */}
          <div className="relative h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center pt-16"
            >
              <h1 className="font-display text-2xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-1">
                Contact Us
              </h1>
              <p className="text-xs md:text-xl text-primary-foreground/80 max-w-2xl mx-auto px-4">
                Have questions about our machines? <br />We're here to help. Reach out to us anytime.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {contactCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-xl border border-border p-6 text-center"
              >
                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <card.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">
                  {card.title}
                </h3>
                {card.content.map((item, i) => (
                  <p key={i} className="text-muted-foreground text-sm">
                    {card.action ? (
                      <a
                        href={card.action(item)}
                        target={card.title === 'Address' ? '_blank' : undefined}
                        rel="noopener noreferrer"
                        className="hover:text-accent transition-colors"
                      >
                        {item}
                      </a>
                    ) : (
                      item
                    )}
                  </p>
                ))}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Image and Form */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Contact Image */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="rounded-2xl overflow-hidden border border-border h-[400px] lg:h-full">
                <img
                  src={contactUsImage}
                  alt="Contact Senbsen India"
                  className="w-full h-full object-cover min-h-[400px]"
                />
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h2 className="font-display text-2xl font-bold text-foreground mb-4">
                Send Us a Message
              </h2>
              <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
                {isSuccess ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-success" />
                    </div>
                    <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                      Message Sent Successfully!
                    </h3>
                    <p className="text-muted-foreground">
                      Thank you for reaching out. We'll respond within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          {...register('name')}
                          placeholder="Your name"
                          disabled={isSubmitting}
                          className="mt-1"
                        />
                        {errors.name && (
                          <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          {...register('email')}
                          placeholder="your@email.com"
                          disabled={isSubmitting}
                          className="mt-1"
                        />
                        {errors.email && (
                          <p className="text-sm text-destructive mt-1">{errors.email.message}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="subject">Subject *</Label>
                      <Input
                        id="subject"
                        {...register('subject')}
                        placeholder="What is this about?"
                        disabled={isSubmitting}
                        className="mt-1"
                      />
                      {errors.subject && (
                        <p className="text-sm text-destructive mt-1">{errors.subject.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        {...register('message')}
                        placeholder="Tell us how we can help..."
                        rows={5}
                        disabled={isSubmitting}
                        className="mt-1"
                      />
                      {errors.message && (
                        <p className="text-sm text-destructive mt-1">{errors.message.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-accent hover:bg-accent/90 text-white font-semibold"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Sending...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Send className="w-4 h-4" />
                          Send Message
                        </span>
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
