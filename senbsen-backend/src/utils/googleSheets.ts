import { google } from 'googleapis';



const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;

const SHEET_NAME = process.env.SHEET_NAME || "Leads"; // Default to "Leads" if not provided



const auth = new google.auth.GoogleAuth({

  credentials: {

    client_email: process.env.GOOGLE_CLIENT_EMAIL,

    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Replace \n with actual newline characters

  },

  scopes: ['https://www.googleapis.com/auth/spreadsheets'],

});



// Maximum rows per sheet before creating a new one
const MAX_ROWS_PER_SHEET = 100000; // Adjust this value as needed

async function getOrCreateAvailableSheet(sheets: any, spreadsheetId: string, baseSheetName: string): Promise<string> {
  try {
    // Check current sheet first
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: baseSheetName,
    });

    const rows = response.data.values || [];

    // If current sheet has less than MAX_ROWS_PER_SHEET, use it
    if (rows.length < MAX_ROWS_PER_SHEET) {
      return baseSheetName;
    }

    console.log(`Sheet "${baseSheetName}" is full (${rows.length} rows). Creating new sheet...`);

  } catch (error: any) {
    // If sheet doesn't exist or other error, we'll create it
    console.log(`Sheet "${baseSheetName}" not found or error occurred. Will create if needed.`);
  }

  // Find the next available sheet number
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
  const existingSheets = spreadsheet.data.sheets || [];
  const existingSheetNames = existingSheets.map((sheet: any) => sheet.properties?.title);

  let sheetNumber = 1;
  let newSheetName = baseSheetName;

  while (existingSheetNames.includes(newSheetName)) {
    // Check if this sheet is also full
    try {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: newSheetName,
      });

      const rows = response.data.values || [];

      if (rows.length < MAX_ROWS_PER_SHEET) {
        console.log(`Using existing sheet "${newSheetName}" with ${rows.length} rows`);
        return newSheetName;
      }

      console.log(`Sheet "${newSheetName}" is also full (${rows.length} rows)`);
    } catch (error) {
      // Sheet exists but we can't read it, skip to next
    }

    sheetNumber++;
    newSheetName = `${baseSheetName} ${sheetNumber}`;
  }

  // Create new sheet with same structure
  console.log(`Creating new sheet: "${newSheetName}"`);

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          addSheet: {
            properties: {
              title: newSheetName,
            },
          },
        },
      ],
    },
  });

  // Copy header row from original sheet
  try {
    const headerResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${baseSheetName}!A1:I1`, // Assuming 7 columns (Serial + 6 data columns)
    });

    if (headerResponse.data.values && headerResponse.data.values[0]) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${newSheetName}!A1`,
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [headerResponse.data.values[0]],
        },
      });
      console.log(`Header row copied to new sheet "${newSheetName}"`);
    }
  } catch (error) {
    console.log(`Could not copy header row to "${newSheetName}":`, error);
  }

  return newSheetName;
}

export async function appendQuoteToSheet(quoteData: string[]) {
  const QUOTES_SPREADSHEET_ID = process.env.GOOGLE_SHEET_QUOTES_ID;
  const QUOTES_SHEET_NAME = 'Quotes';

  if (!QUOTES_SPREADSHEET_ID) {
    console.error("Google Quotes Sheet ID not configured.");
    throw new Error("GOOGLE_SHEET_QUOTES_ID environment variable is required");
  }

  if (!process.env.GOOGLE_CLIENT_EMAIL) {
    console.error("Google Client Email not configured.");
    throw new Error("GOOGLE_CLIENT_EMAIL environment variable is required");
  }

  if (!process.env.GOOGLE_PRIVATE_KEY) {
    console.error("Google Private Key not configured.");
    throw new Error("GOOGLE_PRIVATE_KEY environment variable is required");
  }

  try {

    const client = await auth.getClient();

    const sheets = google.sheets({

      version: 'v4',

      auth: client as any,

    });

    // Get or create available sheet
    const currentSheetName = await getOrCreateAvailableSheet(sheets, QUOTES_SPREADSHEET_ID, QUOTES_SHEET_NAME);

    // Get the current number of rows to calculate next serial number
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: QUOTES_SPREADSHEET_ID,
      range: currentSheetName,
    });

    const rows = response.data.values || [];
    // Subtract 1 for header row, then add 1 for the next serial number
    const nextSerialNumber = rows.length > 0 ? rows.length : 1;

    // Prepend serial number to the quote data
    const dataWithSerial = [nextSerialNumber.toString(), ...quoteData];

    await sheets.spreadsheets.values.append({

      spreadsheetId: QUOTES_SPREADSHEET_ID,

      range: `${currentSheetName}!A2`,

      valueInputOption: 'USER_ENTERED',

      requestBody: {

        values: [dataWithSerial],

      },

    });

    console.log(`Quote appended to Google Sheet "${currentSheetName}" successfully with Serial No: ${nextSerialNumber}`);

  } catch (error: any) {

    console.error('Error appending to Google Sheet:', {
      message: error.message,
      code: error.code,
      status: error.status,
    });
    throw error;

  }

}

export async function appendContactToSheet(contactData: string[]) {
  const SPREADSHEET_ID = process.env.GOOGLE_SHEET_QUOTES_ID;
  const CONTACT_SHEET_NAME = 'Contact';

  if (!SPREADSHEET_ID) {
    console.error("Google Quotes Sheet ID not configured.");
    throw new Error("GOOGLE_SHEET_QUOTES_ID environment variable is required");
  }

  if (!process.env.GOOGLE_CLIENT_EMAIL) {
    console.error("Google Client Email not configured.");
    throw new Error("GOOGLE_CLIENT_EMAIL environment variable is required");
  }

  if (!process.env.GOOGLE_PRIVATE_KEY) {
    console.error("Google Private Key not configured.");
    throw new Error("GOOGLE_PRIVATE_KEY environment variable is required");
  }

  try {

    const client = await auth.getClient();

    const sheets = google.sheets({

      version: 'v4',

      auth: client as any,

    });

    // Get or create available sheet
    const currentSheetName = await getOrCreateAvailableSheet(sheets, SPREADSHEET_ID, CONTACT_SHEET_NAME);

    // Get the current number of rows to calculate next serial number
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: currentSheetName,
    });

    const rows = response.data.values || [];
    // Subtract 1 for header row, then add 1 for the next serial number
    const nextSerialNumber = rows.length > 0 ? rows.length : 1;

    // Prepend serial number to the contact data
    const dataWithSerial = [nextSerialNumber.toString(), ...contactData];

    await sheets.spreadsheets.values.append({

      spreadsheetId: SPREADSHEET_ID,

      range: `${currentSheetName}!A2`,

      valueInputOption: 'USER_ENTERED',

      requestBody: {

        values: [dataWithSerial],

      },

    });

    console.log(`Contact appended to Google Sheet "${currentSheetName}" successfully with Serial No: ${nextSerialNumber}`);

  } catch (error: any) {

    console.error('Error appending to Google Sheet:', {
      message: error.message,
      code: error.code,
      status: error.status,
    });
    throw error;

  }

}

export async function appendLeadToSheet(leadData: string[]) {

  if (!SPREADSHEET_ID) {
    console.error("Google Sheet ID not configured.");
    throw new Error("GOOGLE_SHEET_ID environment variable is required");
  }

  if (!process.env.GOOGLE_CLIENT_EMAIL) {
    console.error("Google Client Email not configured.");
    throw new Error("GOOGLE_CLIENT_EMAIL environment variable is required");
  }

  if (!process.env.GOOGLE_PRIVATE_KEY) {
    console.error("Google Private Key not configured.");
    throw new Error("GOOGLE_PRIVATE_KEY environment variable is required");
  }

  try {

    const client = await auth.getClient();

    const sheets = google.sheets({

      version: 'v4',

      auth: client as any,

    });

    // Get or create available sheet
    const currentSheetName = await getOrCreateAvailableSheet(sheets, SPREADSHEET_ID, SHEET_NAME);

    // Get the current number of rows to calculate next serial number
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: currentSheetName,
    });

    const rows = response.data.values || [];
    // Subtract 1 for header row, then add 1 for the next serial number
    const nextSerialNumber = rows.length > 0 ? rows.length : 1;

    // Prepend serial number to the lead data
    const dataWithSerial = [nextSerialNumber.toString(), ...leadData];

    await sheets.spreadsheets.values.append({

      spreadsheetId: SPREADSHEET_ID,

      range: `${currentSheetName}!A2`,

      valueInputOption: 'USER_ENTERED',

      requestBody: {

        values: [dataWithSerial],

      },

    });

    console.log(`Lead appended to Google Sheet "${currentSheetName}" successfully with Serial No: ${nextSerialNumber}`);

  } catch (error: any) {

    console.error('Error appending to Google Sheet:', {
      message: error.message,
      status: error.status,
      code: error.code,
      details: error.errors,
      spreadsheetId: SPREADSHEET_ID,
      serviceAccount: process.env.GOOGLE_CLIENT_EMAIL
    });

    // Log specific guidance for common errors
    if (error.code === 403) {
      console.error('PERMISSION ERROR: The service account does not have access to the Google Sheet.');
      console.error(`Please share the Google Sheet with: ${process.env.GOOGLE_CLIENT_EMAIL}`);
      console.error('And give it "Editor" permission.');
    } else if (error.code === 404) {
      console.error('NOT FOUND ERROR: The Google Sheet ID or sheet name is incorrect.');
      console.error(`Sheet ID: ${SPREADSHEET_ID}, Sheet Name: ${SHEET_NAME}`);
    }

    throw error; // Re-throw so calling code can handle it

  }

}

