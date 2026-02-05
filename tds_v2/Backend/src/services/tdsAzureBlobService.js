import { BlobServiceClient } from '@azure/storage-blob';
import dotenv from 'dotenv';

dotenv.config();

class TDSAzureBlobService {
  constructor() {
    this.accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
    this.accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
    this.containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || 'tds-charters';
    
    if (!this.accountName || !this.accountKey) {
      console.warn('⚠️  Azure Blob Storage credentials not configured');
      this.isConfigured = false;
      return;
    }

    const connectionString = `DefaultEndpointsProtocol=https;AccountName=${this.accountName};AccountKey=${this.accountKey};EndpointSuffix=core.windows.net`;
    this.blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    this.containerClient = this.blobServiceClient.getContainerClient(this.containerName);
    this.isConfigured = true;
  }

  async ensureContainer() {
    if (!this.isConfigured) {
      throw new Error('Azure Blob Storage not configured');
    }

    try {
      const exists = await this.containerClient.exists();
      if (!exists) {
        await this.containerClient.create({
          access: 'blob' // Public read access for files
        });
        console.log(`✅ Created Azure Blob container: ${this.containerName}`);
      }
    } catch (error) {
      console.error('Error ensuring container exists:', error);
      throw error;
    }
  }

  async uploadTDSRequirementsFile(file, projectId, tdsId) {
    if (!this.isConfigured) {
      throw new Error('Azure Blob Storage not configured. Please set AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_ACCOUNT_KEY');
    }

    await this.ensureContainer();

    // Generate unique blob name: projects/{projectId}/tds/{tdsId}/requirements_{timestamp}_{filename}
    const timestamp = Date.now();
    const sanitizedFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const blobName = `projects/${projectId}/tds/${tdsId}/requirements_${timestamp}_${sanitizedFileName}`;

    const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

    try {
      // Upload file buffer
      const uploadResponse = await blockBlobClient.uploadData(file.buffer, {
        blobHTTPHeaders: {
          blobContentType: file.mimetype
        }
      });

      console.log(`✅ Uploaded TDS requirements file: ${blobName}`);

      return {
        filePath: blobName,
        blobUrl: blockBlobClient.url,
        fileName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
        uploadResponse
      };
    } catch (error) {
      console.error('Error uploading file to Azure Blob:', error);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  
  async uploadTDSDocument(projectId, tdsId, fileBuffer, originalName, mimeType) {
    if (!this.isConfigured) {
      throw new Error('Azure Blob Storage not configured. Please set AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_ACCOUNT_KEY');
    }

    await this.ensureContainer();

    // Generate unique blob name: projects/{projectId}/tds/{tdsId}/documents/{timestamp}_{filename}
    const timestamp = Date.now();
    const sanitizedFileName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const blobName = `projects/${projectId}/tds/${tdsId}/documents/${timestamp}_${sanitizedFileName}`;

    const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

    try {
      // Upload file buffer
      const uploadResponse = await blockBlobClient.uploadData(fileBuffer, {
        blobHTTPHeaders: {
          blobContentType: mimeType
        }
      });

      console.log(`✅ Uploaded TDS document: ${blobName}`);

      return {
        filePath: blobName,
        blobUrl: blockBlobClient.url,
        fileName: originalName,
        fileType: mimeType,
        uploadResponse
      };
    } catch (error) {
      console.error('Error uploading document to Azure Blob:', error);
      throw new Error(`Failed to upload document: ${error.message}`);
    }
  }

  async downloadFile(blobName) {
    if (!this.isConfigured) {
      throw new Error('Azure Blob Storage not configured');
    }

    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      const downloadResponse = await blockBlobClient.download();
      return downloadResponse.readableStreamBody;
    } catch (error) {
      console.error('Error downloading file:', error);
      throw error;
    }
  }

  async deleteFile(blobName) {
    if (!this.isConfigured) {
      throw new Error('Azure Blob Storage not configured');
    }

    try {
      const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
      await blockBlobClient.delete();
      console.log(`✅ Deleted file: ${blobName}`);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  isReady() {
    return this.isConfigured;
  }
}

// Singleton instance
const tdsAzureBlobService = new TDSAzureBlobService();

export default tdsAzureBlobService;
