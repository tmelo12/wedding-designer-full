const express = require('express');
const { Project } = require('../models');
const router = express.Router();

// middleware simple: auth placeholder (in production, verify JWT)
function requireAuth(req,res,next){
  // accept user from req.header 'x-user-id' for dev; or decode JWT
  const uid = req.headers['x-user-id'];
  if(!uid) return res.status(401).json({error:'not authenticated'});
  req.user = { id: uid };
  next();
}

// list public projects or user projects (simplified)
router.get('/', async (req,res)=>{
  const ps = await Project.findAll({ limit: 50, order:[['updatedAt','DESC']]});
  res.json(ps);
});

router.get('/:id', async (req,res)=>{
  const p = await Project.findByPk(req.params.id);
  if(!p) return res.status(404).json({error:'not found'});
  res.json(p);
});

router.post('/', requireAuth, async (req,res)=>{
  const { title, layout, metadata } = req.body;
  const p = await Project.create({ title, layout, metadata, ownerId: req.user.id });
  res.json(p);
});

router.put('/:id', requireAuth, async (req,res)=>{
  const p = await Project.findByPk(req.params.id);
  if(!p) return res.status(404).json({error:'not found'});
  if(p.ownerId !== req.user.id) return res.status(403).json({error:'forbidden'});
  p.title = req.body.title || p.title;
  p.layout = req.body.layout || p.layout;
  p.metadata = req.body.metadata || p.metadata;
  await p.save();
  res.json(p);
});

router.delete('/:id', requireAuth, async (req,res)=>{
  const p = await Project.findByPk(req.params.id);
  if(!p) return res.status(404).json({error:'not found'});
  if(p.ownerId !== req.user.id) return res.status(403).json({error:'forbidden'});
  await p.destroy();
  res.json({ok:true});
});

module.exports = router;
