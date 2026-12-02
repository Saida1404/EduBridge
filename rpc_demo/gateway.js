// Browser uchun HTTP API gateway; barcha biznes amallari ichki gRPC servisiga uzatiladi.
const express = require('express');
const cors = require('cors');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const app = express();
app.use(cors()); app.use(express.json({limit:'256kb'}));
const def = protoLoader.loadSync(path.join(__dirname,'edubridge.proto'), {keepCase:false, longs:String, enums:String, defaults:true, oneofs:true});
const proto = grpc.loadPackageDefinition(def).edubridge;
const rpc = new proto.EduBridgeRpc('127.0.0.1:50051', grpc.credentials.createInsecure());
const call = (method, payload) => new Promise((resolve,reject)=>rpc[method](payload,(err,result)=>err?reject(err):resolve(result)));
const cleanProject = p => ({id:p.projectId,title:p.title,company:p.company,category:p.category,level:p.level,description:p.description,deadline:p.deadline,owner:p.owner,requiredSkills:p.requiredSkills||[],matchScore:p.matchScore||0});
const cleanApplication = a => ({id:a.applicationId,taskId:a.projectId,student:a.studentId,studentName:a.studentName,status:a.status,date:a.createdAt});
app.get('/api/health',(req,res)=>res.json({ok:true,service:'EduBridge HTTP-to-gRPC gateway'}));
app.get('/api/profile/:studentId',async(req,res)=>{try{const p=await call('GetStudentProfile',{studentId:req.params.studentId});res.json({id:p.studentId,name:p.fullName,email:p.studentId,role:p.role,skills:p.skills})}catch(e){res.status(e.code===grpc.status.NOT_FOUND?404:502).json({error:e.details||e.message})}});
app.put('/api/profile/:studentId',async(req,res)=>{try{const p=await call('UpsertStudentProfile',{studentId:req.params.studentId,fullName:req.body.name||'',skills:req.body.skills||[],role:req.body.role||'student'});res.json({id:p.studentId,name:p.fullName,email:p.studentId,role:p.role,skills:p.skills})}catch(e){res.status(400).json({error:e.details||e.message})}});
app.get('/api/projects',async(req,res)=>{try{const x=await call('ListProjects',{});res.json(x.projects.map(cleanProject))}catch(e){res.status(502).json({error:e.details||e.message})}});
app.post('/api/projects',async(req,res)=>{try{const b=req.body;const p=await call('CreateProject',{title:b.title||'',company:b.company||'',category:b.category||'',level:b.level||'',description:b.description||'',deadline:b.deadline||'',owner:b.owner||'',requiredSkills:b.requiredSkills||[]});res.status(201).json(cleanProject(p))}catch(e){res.status(400).json({error:e.details||e.message})}});
app.post('/api/applications',async(req,res)=>{try{const b=req.body;const a=await call('SubmitApplication',{projectId:String(b.projectId||''),studentId:b.studentId||'',studentName:b.studentName||''});res.status(201).json(cleanApplication(a))}catch(e){res.status(e.code===grpc.status.ALREADY_EXISTS?409:e.code===grpc.status.NOT_FOUND?404:400).json({error:e.details||e.message})}});
app.get('/api/applications',async(req,res)=>{try{const a=await call('ListApplications',{studentId:req.query.studentId||'',owner:req.query.owner||''});res.json(a.applications.map(cleanApplication))}catch(e){res.status(502).json({error:e.details||e.message})}});
app.put('/api/applications/:id/status',async(req,res)=>{try{const a=await call('UpdateApplicationStatus',{applicationId:req.params.id,owner:req.body.owner||'',status:req.body.status||''});res.json(cleanApplication(a))}catch(e){const code=e.code===grpc.status.NOT_FOUND?404:e.code===grpc.status.PERMISSION_DENIED?403:400;res.status(code).json({error:e.details||e.message})}});

app.get('/api/chat/:projectId',async(req,res)=>{try{
 const x=await call('ListChatMessages',{projectId:req.params.projectId,studentId:req.query.studentId||'',owner:req.query.owner||'',requesterId:req.query.requesterId||''});
 res.json(x.messages.map(m=>({id:m.messageId,projectId:m.projectId,studentId:m.studentId,owner:m.owner,senderId:m.senderId,senderName:m.senderName,text:m.text,createdAt:m.createdAt})));
}catch(e){const code=e.code===grpc.status.PERMISSION_DENIED?403:e.code===grpc.status.NOT_FOUND?404:e.code===grpc.status.FAILED_PRECONDITION?409:400;res.status(code).json({error:e.details||e.message})}});
app.post('/api/chat/:projectId',async(req,res)=>{try{
 const b=req.body;const m=await call('SendChatMessage',{projectId:req.params.projectId,studentId:b.studentId||'',owner:b.owner||'',senderId:b.senderId||'',senderName:b.senderName||'',text:b.text||''});
 res.status(201).json({id:m.messageId,projectId:m.projectId,studentId:m.studentId,owner:m.owner,senderId:m.senderId,senderName:m.senderName,text:m.text,createdAt:m.createdAt});
}catch(e){const code=e.code===grpc.status.PERMISSION_DENIED?403:e.code===grpc.status.NOT_FOUND?404:e.code===grpc.status.FAILED_PRECONDITION?409:400;res.status(code).json({error:e.details||e.message})}});

app.get('/api/recommendations/:studentId',async(req,res)=>{try{const x=await call('GetRecommendedProjects',{studentId:req.params.studentId});res.json(x.projects.map(cleanProject))}catch(e){res.status(e.code===grpc.status.NOT_FOUND?404:502).json({error:e.details||e.message})}});
const port=Number(process.env.PORT||3000); app.listen(port,'127.0.0.1',()=>console.log(`EduBridge API gateway: http://127.0.0.1:${port}`));
