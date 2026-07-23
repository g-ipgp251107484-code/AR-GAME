import { DriveFileItem, DriveSavedProgress } from '../types';

// In-memory token cache (never stored in localStorage or sessionStorage as per security rules)
let inMemoryAccessToken: string | null = null;

export const setCachedAccessToken = (token: string | null) => {
  inMemoryAccessToken = token;
};

export const getCachedAccessToken = (): string | null => {
  return inMemoryAccessToken;
};

export const clearCachedAccessToken = () => {
  inMemoryAccessToken = null;
};

/**
 * List files stored in Google Drive matching the Habitat Haiwan AR app name or pattern
 */
export async function listAppFilesFromDrive(accessToken: string): Promise<DriveFileItem[]> {
  try {
    const query = encodeURIComponent("trashed = false and (name contains 'Habitat' or name contains 'Sijil' or name contains 'Pencapaian')");
    const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,createdTime,size,webViewLink)&orderBy=createdTime%20desc`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Gagal mengambil senarai fail (${response.status})`);
    }

    const data = await response.json();
    return data.files || [];
  } catch (error: any) {
    console.error('Error listing files from Google Drive:', error);
    throw error;
  }
}

/**
 * Save game progress (JSON) to Google Drive
 */
export async function saveProgressToDrive(
  accessToken: string,
  progress: DriveSavedProgress
): Promise<DriveFileItem> {
  const fileName = `Habitat_Haiwan_AR_Kemajuan_${progress.studentName.replace(/\s+/g, '_')}_L${progress.level}.json`;
  const fileContent = JSON.stringify(progress, null, 2);

  const metadata = {
    name: fileName,
    mimeType: 'application/json',
    description: 'Data rekod pencapaian murid bagi aplikasi Habitat Haiwan AR',
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    fileContent +
    closeDelimiter;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,createdTime,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `Gagal menyimpan kemajuan ke Google Drive (${response.status})`);
  }

  return await response.json();
}

/**
 * Save HTML Certificate of Achievement to Google Drive
 */
export async function saveCertificateToDrive(
  accessToken: string,
  studentName: string,
  level: number,
  score: number,
  maxCombo: number,
  timeFormatted: string
): Promise<DriveFileItem> {
  const fileName = `Sijil_Pencapaian_Habitat_Haiwan_AR_${studentName.replace(/\s+/g, '_')}.html`;
  
  const htmlContent = `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8">
  <title>Sijil Pencapaian - Habitat Haiwan AR</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
    }
    .certificate {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      border: 8px solid #f59e0b;
      border-radius: 24px;
      padding: 40px;
      max-width: 650px;
      text-align: center;
      box-shadow: 0 25px 50px -12px rgba(245, 158, 11, 0.25);
    }
    h1 { color: #f59e0b; font-size: 32px; margin-bottom: 5px; }
    h2 { color: #38bdf8; font-size: 24px; margin-top: 0; }
    .student-name { color: #10b981; font-size: 36px; font-weight: bold; margin: 20px 0; text-decoration: underline; }
    .stats { display: flex; justify-content: space-around; margin: 30px 0; background: rgba(255,255,255,0.05); padding: 15px; border-radius: 16px; }
    .stat-item { flex: 1; }
    .stat-val { font-size: 22px; font-weight: bold; color: #fbbf24; }
    .stat-lbl { font-size: 12px; color: #94a3b8; }
    .footer { margin-top: 30px; font-size: 12px; color: #64748b; }
  </style>
</head>
<body>
  <div class="certificate">
    <h1>🏆 SIJIL PENCAPAIAN 🐾</h1>
    <h2>Habitat Haiwan AR - Pembelajaran Interaktif</h2>
    <p>Sijil ini dengan bangganya dianugerahkan kepada:</p>
    <div class="student-name">${studentName}</div>
    <p>kerana telah berjaya melengkapkan latihan pengecaman habitat haiwan dengan cemerlang!</p>
    
    <div class="stats">
      <div class="stat-item">
        <div class="stat-val">Tahap ${level}</div>
        <div class="stat-lbl">TAHAP TERTINGGI</div>
      </div>
      <div class="stat-item">
        <div class="stat-val">${score}</div>
        <div class="stat-lbl">JUMLAH MARKAH</div>
      </div>
      <div class="stat-item">
        <div class="stat-val">x${maxCombo}</div>
        <div class="stat-lbl">COMBO MAKSIMUM</div>
      </div>
      <div class="stat-item">
        <div class="stat-val">${timeFormatted}</div>
        <div class="stat-lbl">MASA</div>
      </div>
    </div>
    
    <div class="footer">
      Tarikh Dikeluarkan: ${new Date().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}<br>
      Disimpan secara automatik ke Google Drive
    </div>
  </div>
</body>
</html>`;

  const metadata = {
    name: fileName,
    mimeType: 'text/html',
    description: 'Sijil Pencapaian Rasmi Murid Habitat Haiwan AR',
  };

  const boundary = '-------314159265358979323846';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: text/html\r\n\r\n' +
    htmlContent +
    closeDelimiter;

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,createdTime,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `Gagal menyimpan sijil ke Google Drive (${response.status})`);
  }

  return await response.json();
}

/**
 * Download / Read content of JSON progress file from Google Drive
 */
export async function loadProgressFromDrive(accessToken: string, fileId: string): Promise<DriveSavedProgress> {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat turun data dari Google Drive (${response.status})`);
  }

  return await response.json();
}

/**
 * Delete a file from Google Drive (MUST be called ONLY after explicit user confirmation!)
 */
export async function deleteFileFromDrive(accessToken: string, fileId: string): Promise<boolean> {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.error?.message || `Gagal memadam fail daripada Google Drive (${response.status})`);
  }

  return true;
}
