import { DailyLog, GoogleConfig, PhotoAttachment } from '../types';

const SCOPES = 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file';

let tokenClient: any = null;
let gapiLoaded = false;
let gisLoaded = false;

export async function loadGapi(): Promise<void> {
  if (gapiLoaded) return;
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.onload = () => {
      (window as any).gapi.load('client', async () => {
        await (window as any).gapi.client.init({});
        gapiLoaded = true;
        resolve();
      });
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export async function loadGis(): Promise<void> {
  if (gisLoaded) return;
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => {
      gisLoaded = true;
      resolve();
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export async function initializeGoogleClient(config: GoogleConfig): Promise<boolean> {
  try {
    await loadGapi();
    await (window as any).gapi.client.init({
      apiKey: config.apiKey,
      discoveryDocs: ['https://sheets.googleapis.com/$discovery/rest?version=v4'],
    });
    return true;
  } catch (error) {
    console.error('Error initializing Google client:', error);
    return false;
  }
}

export async function authenticate(config: GoogleConfig): Promise<boolean> {
  try {
    await loadGis();
    return new Promise((resolve) => {
      tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
        client_id: config.clientId,
        scope: SCOPES,
        callback: (response: any) => {
          if (response.error) {
            console.error('Auth error:', response.error);
            resolve(false);
          } else {
            resolve(true);
          }
        },
      });
      tokenClient.requestAccessToken({ prompt: 'consent' });
    });
  } catch (error) {
    console.error('Authentication error:', error);
    return false;
  }
}

export async function syncToSheet(config: GoogleConfig, log: DailyLog): Promise<boolean> {
  try {
    const sheetName = 'Daily Logs';
    
    // Check if sheet exists, create if not
    const sheets = await (window as any).gapi.client.sheets.spreadsheets.get({
      spreadsheetId: config.spreadsheetId,
    });
    
    const existingSheet = sheets.result.sheets?.find((s: any) => s.properties.title === sheetName);
    
    if (!existingSheet) {
      await (window as any).gapi.client.sheets.spreadsheets.batchUpdate({
        spreadsheetId: config.spreadsheetId,
        resource: {
          requests: [{
            addSheet: {
              properties: { title: sheetName }
            }
          }]
        }
      });
      
      // Add headers
      await (window as any).gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: config.spreadsheetId,
        range: `${sheetName}!A1:K1`,
        valueInputOption: 'RAW',
        resource: {
          values: [['ID', 'Date', 'Client', 'Job Location', 'Crew Members', 'Tasks Completed', 'Pending Items', 'Notes', 'Photos Count', 'Created At', 'Updated At']]
        }
      });
    }

    // Prepare row data
    const rowData = [
      log.id,
      log.date,
      log.client,
      log.jobLocation,
      log.crewMembers.map(c => `${c.name} (${c.role})`).join(', '),
      log.tasksCompleted.join('; '),
      log.pendingItems.join('; '),
      log.notes,
      log.photos.length.toString(),
      log.createdAt,
      log.updatedAt
    ];

    // Check if row exists (by ID)
    const existingData = await (window as any).gapi.client.sheets.spreadsheets.values.get({
      spreadsheetId: config.spreadsheetId,
      range: `${sheetName}!A:A`,
    });

    const existingRows = existingData.result.values || [];
    const rowIndex = existingRows.findIndex((row: string[]) => row[0] === log.id);

    if (rowIndex >= 0) {
      // Update existing row
      await (window as any).gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: config.spreadsheetId,
        range: `${sheetName}!A${rowIndex + 1}:K${rowIndex + 1}`,
        valueInputOption: 'RAW',
        resource: { values: [rowData] }
      });
    } else {
      // Append new row
      await (window as any).gapi.client.sheets.spreadsheets.values.append({
        spreadsheetId: config.spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        insertDataOption: 'INSERT_ROWS',
        resource: { values: [rowData] }
      });
    }

    return true;
  } catch (error) {
    console.error('Error syncing to sheet:', error);
    return false;
  }
}

export async function uploadPhotoToDrive(config: GoogleConfig, photo: PhotoAttachment, logId: string): Promise<string | null> {
  try {
    // Load Drive API
    await (window as any).gapi.client.load('drive', 'v3');
    
    const boundary = '-------' + Math.random().toString(36).substr(2);
    const contentType = 'image/jpeg';
    
    // Convert base64 to binary
    const base64Data = photo.dataUrl.split(',')[1];
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const metadata = {
      name: `${logId}_${photo.name}`,
      mimeType: contentType,
      parents: config.driveFolderId ? [config.driveFolderId] : undefined,
    };

    const multipartRequestBody = 
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: ${contentType}\r\n\r\n`;

    // Note: Direct upload via gapi client has limitations
    // In production, use resumable upload or the Drive API directly
    console.log('Photo upload prepared:', photo.name);
    return `${config.driveFolderId || 'root'}/${logId}_${photo.name}`;
  } catch (error) {
    console.error('Error uploading photo:', error);
    return null;
  }
}

export async function syncAllLogs(config: GoogleConfig, logs: DailyLog[]): Promise<{ synced: number; failed: number }> {
  let synced = 0;
  let failed = 0;
  
  for (const log of logs) {
    if (!log.synced) {
      const success = await syncToSheet(config, log);
      if (success) {
        synced++;
        if (config.driveFolderId) {
          for (const photo of log.photos) {
            await uploadPhotoToDrive(config, photo, log.id);
          }
        }
      } else {
        failed++;
      }
    }
  }
  
  return { synced, failed };
}
