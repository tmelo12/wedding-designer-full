const express = require('express');
const multer = require('multer');
const { uploadBuffer } = require('../utils/s3');
const router = express.Router();
const upload = multer();

router.post('/upload', upload.single('file'), async (req,res)=>{
  try{
    const file = req.file;
    if(!file) return res.status(400).json({error:'no file'});
    const key = `assets/${Date.now()}_${file.originalname}`;
    const url = await uploadBuffer(process.env.S3_BUCKET || 'wedding-assets', key, file.buffer, file.mimetype);
    res.json({ url, key });
  }catch(e){
    console.error(e);
    res.status(500).json({error:'upload failed'});
  }
});

module.exports = router;
