import { BlobServiceClient } from '@azure/storage-blob';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME;

let blobServiceClient;

if (accountName && accountKey) {
  const connectionString = `DefaultEndpointsProtocol=https;AccountName=${accountName};AccountKey=${accountKey};EndpointSuffix=core.windows.net`;
  blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
}

export async function uploadFileToBlob(file, folder = 'documents') {
  try {
    if (!blobServiceClient) {
      throw new Error('Azure Storage not configured');
    }

    const containerClient = blobServiceClient.getContainerClient(containerName);
    
    // Ensure container exists
    await containerClient.createIfNotExists({
      access: 'blob'
    });

    // Generate unique filename
    const fileExtension = file.originalname.split('.').pop();
    const uniqueFileName = `${folder}/${uuidv4()}.${fileExtension}`;
    
    const blockBlobClient = containerClient.getBlockBlobClient(uniqueFileName);
    
    // Upload file
    await blockBlobClient.uploadData(file.buffer, {
      blobHTTPHeaders: {
        blobContentType: file.mimetype
      }
    });

    return {
      fileName: uniqueFileName,
      fileUrl: blockBlobClient.url,
      fileType: file.mimetype,
      fileSize: file.size
    };
  } catch (error) {
    console.error('Azure Blob upload error:', error);
    throw new Error('Failed to upload file to Azure Blob Storage');
  }
}

export async function deleteFileFromBlob(fileName) {
  try {
    if (!blobServiceClient) {
      throw new Error('Azure Storage not configured');
    }

    const containerClient = blobServiceClient.getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(fileName);
    
    await blockBlobClient.deleteIfExists();
    return true;
  } catch (error) {
    console.error('Azure Blob delete error:', error);
    throw new Error('Failed to delete file from Azure Blob Storage');
  }
}

export async function getFileFromBlob(fileName) {
  try {
    if (!blobServiceClient) {
      throw new Error('Azure Storage not configured');
    }

    const containerClient = blobServiceClient.getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(fileName);
    
    const downloadResponse = await blockBlobClient.download();
    return downloadResponse.readableStreamBody;
  } catch (error) {
    console.error('Azure Blob download error:', error);
    throw new Error('Failed to download file from Azure Blob Storage');
  }
}
