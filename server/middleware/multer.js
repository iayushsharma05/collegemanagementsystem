import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {

    let folder = "general";

    if (file.fieldname === "documents") {
      folder = "uploads/documents";
    }

    else if (file.fieldname === "photo") {
      folder = "uploads/photos";
    }

    else if (file.fieldname === "image") {
      folder = "uploads/announcements/images";
    }

    else if (file.fieldname === "pdf") {
      folder = "uploads/announcements/pdfs";
    }

    return {
      folder: folder,
      public_id: Date.now() + "-" + Math.round(Math.random() * 1E9),
      resource_type: "auto"
    };
  }
});

const upload = multer({ storage });

export default upload;