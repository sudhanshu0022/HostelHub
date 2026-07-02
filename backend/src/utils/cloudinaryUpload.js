import { promises as fs } from 'fs'
import cloudinary from '../config/cloudinary.js'

export const uploadToCloudinary = async (localFilePath, folderName = 'hostelhub') => {
  try {
    if (!localFilePath) return null

    // Check for mock credentials
    const isMock = !process.env.CLOUDINARY_CLOUD_NAME || 
                   process.env.CLOUDINARY_CLOUD_NAME === 'mock_cloudinary' ||
                   process.env.CLOUDINARY_CLOUD_NAME === 'mock_cloud'

    if (isMock) {
      console.log('Using mock Cloudinary upload fallback URL.')
      // Delete local file
      await fs.unlink(localFilePath)
      return `https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800`
    }

    const response = await cloudinary.uploader.upload(localFilePath, {
      folder: folderName,
      resource_type: 'auto'
    })

    // Delete local file after upload
    await fs.unlink(localFilePath)
    return response.secure_url
  } catch (error) {
    console.error(`Cloudinary upload failed: ${error.message}. Cleaning local file.`)
    try {
      await fs.unlink(localFilePath)
    } catch (err) {
      // Ignored
    }
    // Return a mock visual placeholder on failure to avoid blocking app flow
    return `https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800`
  }
}
