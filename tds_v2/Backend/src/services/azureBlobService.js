import { BlobServiceClient, generateBlobSASQueryParameters, BlobSASPermissions, StorageSharedKeyCredential } from '@azure/storage-blob';
import dotenv from 'dotenv';

dotenv.config();

class AzureBlobService {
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
    this.sharedKeyCredential = new StorageSharedKeyCredential(this.accountName, this.accountKey);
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

  async uploadFile(file, projectId, version) {
    if (!this.isConfigured) {
      throw new Error('Azure Blob Storage not configured. Please set AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_ACCOUNT_KEY');
    }

    await this.ensureContainer();

    // Generate unique blob name: projects/{projectId}/charters/v{version}_{timestamp}_{filename}
    const timestamp = Date.now();
    const sanitizedFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const blobName = `projects/${projectId}/charters/v${version}_${timestamp}_${sanitizedFileName}`;

    const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

    try {
      // Upload file buffer
      const uploadResponse = await blockBlobClient.uploadData(file.buffer, {
        blobHTTPHeaders: {
          blobContentType: file.mimetype
        }
      });

      console.log(`✅ Uploaded charter file: ${blobName}`);

      return {
        filePath: blobName,
        blobUrl: blockBlobClient.url,
        uploadResponse
      };
    } catch (error) {
      console.error('Error uploading file to Azure Blob:', error);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  async getFileUrl(blobName) {
    if (!this.isConfigured) {
      throw new Error('Azure Blob Storage not configured');
    }

    // Generate SAS token for secure temporary access (valid for 1 hour)
    const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
    
    const startsOn = new Date();
    const expiresOn = new Date(startsOn);
    expiresOn.setHours(expiresOn.getHours() + 1); // 1 hour expiry

    const sasToken = generateBlobSASQueryParameters({
      containerName: this.containerName,
      blobName: blobName,
      permissions: BlobSASPermissions.parse("r"), // Read only
      startsOn: startsOn,
      expiresOn: expiresOn,
    }, this.sharedKeyCredential).toString();

    return `${blockBlobClient.url}?${sasToken}`;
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

  isReady() {
    return this.isConfigured;
  }
}

// Singleton instance
const azureBlobService = new AzureBlobService();

export default azureBlobService;
