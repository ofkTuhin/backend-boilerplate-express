import { v2 as cloudinary, UploadApiResponse } from 'cloudinary'
import fs from 'fs'
import config from '../config'

cloudinary.config({
  cloud_name: config.cloudinary.cloud_name,
  api_key: config.cloudinary.api_key,
  api_secret: config.cloudinary.api_secret,
})

export const uploadOneCloudinary = async (
  localFilePath: string
): Promise<UploadApiResponse | null> => {
  try {
    if (!localFilePath) {
      return null
    }

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: 'auto',
    })

    fs.unlinkSync(localFilePath)
    return response
  } catch (error) {
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath)
    }

    console.error('Cloudinary upload error:', error)
    return null
  }
}
