"""EduBridge gRPC backend. JSON fayl o'quv MVP uchun doimiy saqlash vazifasini bajaradi."""
from concurrent import futures
from pathlib import Path
from datetime import datetime, timezone
import json, uuid
import grpc
import edubridge_pb2 as pb
import edubridge_pb2_grpc as rpc

DATA_FILE = Path(__file__).with_name('data.json')
def load_data():
    if DATA_FILE.exists():
        try: return json.loads(DATA_FILE.read_text(encoding='utf-8'))
        except (json.JSONDecodeError, OSError): pass
    return {
      'students': {},
      'projects': [
        {'id':'1','title':'Talabalar uchun veb-sayt yaratish','company':'TechNova','category':'IT va dasturlash','level':'O‘rta','description':'Kichik biznes uchun moslashuvchan veb-sayt interfeysini ishlab chiqish.','deadline':'2026-12-15','owner':'company@technova.uz','skills':['html','css','javascript']},
        {'id':'2','title':'Mobil ilova UX/UI dizayni','company':'DesignLab','category':'Dizayn va kreativ','level':'Boshlang‘ich','description':'Ta’lim mobil ilovasi uchun UX/UI prototipini tayyorlash.','deadline':'2026-12-20','owner':'company@designlab.uz','skills':['figma','ui','ux']},
        {'id':'3','title':'Ma’lumotlar tahlili va vizualizatsiya','company':'DataWay','category':'Iqtisodiyot va tahlil','level':'Yuqori','description':'Jadval ma’lumotlarini tahlil qilish va hisobot tayyorlash.','deadline':'2027-01-05','owner':'company@dataway.uz','skills':['python','sql','excel']}
      ], 'applications': [], 'messages': []}
data = load_data()
data.setdefault('messages', [])
def save(): DATA_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
def profile_msg(key, item): return pb.StudentProfile(student_id=key, full_name=item.get('full_name',''), skills=item.get('skills',[]), role=item.get('role','student'))
def project_msg(x, skills=()):
    required=x.get('skills',[]); wanted={s.lower() for s in skills}
    score=round(100*len(wanted & {s.lower() for s in required})/len(required)) if required else 0
    return pb.Project(project_id=str(x['id']),title=x.get('title',''),company=x.get('company',''),category=x.get('category',''),level=x.get('level',''),description=x.get('description',''),deadline=x.get('deadline',''),owner=x.get('owner',''),required_skills=required,match_score=score)
class Service(rpc.EduBridgeRpcServicer):
    def GetStudentProfile(self, req, ctx):
        item=data['students'].get(req.student_id)
        if not item: ctx.abort(grpc.StatusCode.NOT_FOUND, 'Talaba profili topilmadi')
        return profile_msg(req.student_id,item)
    def UpsertStudentProfile(self, req, ctx):
        if not req.student_id or not req.full_name: ctx.abort(grpc.StatusCode.INVALID_ARGUMENT,'Talaba ID va ism talab qilinadi')
        data['students'][req.student_id]={'full_name':req.full_name,'skills':list(req.skills),'role':req.role or 'student'}; save()
        return profile_msg(req.student_id,data['students'][req.student_id])
    def ListProjects(self, req, ctx): return pb.ProjectList(projects=[project_msg(x) for x in data['projects']])
    def CreateProject(self, req, ctx):
        if not req.title or not req.description or not req.owner: ctx.abort(grpc.StatusCode.INVALID_ARGUMENT,'Loyiha nomi, tavsifi va egasi kerak')
        x={'id':str(uuid.uuid4()),'title':req.title,'company':req.company,'category':req.category,'level':req.level,'description':req.description,'deadline':req.deadline,'owner':req.owner,'skills':list(req.required_skills)}
        data['projects'].insert(0,x); save(); return project_msg(x)
    def SubmitApplication(self, req, ctx):
        if not any(str(x['id'])==req.project_id for x in data['projects']): ctx.abort(grpc.StatusCode.NOT_FOUND,'Loyiha topilmadi')
        if any(a['project_id']==req.project_id and a['student_id']==req.student_id for a in data['applications']): ctx.abort(grpc.StatusCode.ALREADY_EXISTS,'Bu loyiha uchun ariza yuborilgan')
        a={'id':str(uuid.uuid4()),'project_id':req.project_id,'student_id':req.student_id,'student_name':req.student_name,'status':'Kutilmoqda','created_at':datetime.now(timezone.utc).isoformat()}
        data['applications'].append(a); save(); return pb.Application(application_id=a['id'],project_id=a['project_id'],student_id=a['student_id'],student_name=a['student_name'],status=a['status'],created_at=a['created_at'])
    def ListApplications(self, req, ctx):
        rows=[]
        for a in data['applications']:
            project=next((x for x in data['projects'] if str(x['id'])==a['project_id']),None)
            if req.student_id and a['student_id']!=req.student_id: continue
            if req.owner and (not project or project.get('owner')!=req.owner): continue
            rows.append(pb.Application(application_id=a['id'],project_id=a['project_id'],student_id=a['student_id'],student_name=a['student_name'],status=a['status'],created_at=a['created_at']))
        return pb.ApplicationList(applications=rows)
    def UpdateApplicationStatus(self, req, ctx):
        if req.status not in ('Qabul qilindi', 'Rad etildi'):
            ctx.abort(grpc.StatusCode.INVALID_ARGUMENT, 'Ariza holati noto‘g‘ri')
        item = next((a for a in data['applications'] if a['id'] == req.application_id), None)
        if not item:
            ctx.abort(grpc.StatusCode.NOT_FOUND, 'Ariza topilmadi')
        project = next((p for p in data['projects'] if str(p['id']) == item['project_id']), None)
        if not project:
            ctx.abort(grpc.StatusCode.NOT_FOUND, 'Loyiha topilmadi')
        # Kompaniya faqat o‘z loyihasiga kelgan arizani boshqarishi mumkin.
        # Bo‘sh owner qiymati faqat demo admin ko‘rinishi uchun ruxsat etiladi.
        if req.owner and project.get('owner') != req.owner:
            ctx.abort(grpc.StatusCode.PERMISSION_DENIED, 'Bu arizani boshqarish huquqi yo‘q')
        item['status'] = req.status
        save()
        return pb.Application(application_id=item['id'], project_id=item['project_id'], student_id=item['student_id'], student_name=item['student_name'], status=item['status'], created_at=item['created_at'])


    def _chat_pair(self, project_id, student_id, owner, requester_id, ctx):
        project = next((p for p in data['projects'] if str(p['id']) == project_id), None)
        if not project: ctx.abort(grpc.StatusCode.NOT_FOUND, 'Loyiha topilmadi')
        if project.get('owner') != owner: ctx.abort(grpc.StatusCode.PERMISSION_DENIED, 'Kompaniya loyiha egasi emas')
        application = next((a for a in data['applications'] if a['project_id']==project_id and a['student_id']==student_id and a['status']=='Qabul qilindi'), None)
        if not application: ctx.abort(grpc.StatusCode.FAILED_PRECONDITION, 'Chat faqat qabul qilingan ariza uchun ochiladi')
        if requester_id not in (student_id, owner): ctx.abort(grpc.StatusCode.PERMISSION_DENIED, 'Bu suhbatga kirish huquqi yo‘q')
        return project

    def SendChatMessage(self, req, ctx):
        text = req.text.strip()
        if not text: ctx.abort(grpc.StatusCode.INVALID_ARGUMENT, 'Xabar bo‘sh bo‘lishi mumkin emas')
        if len(text) > 4000: ctx.abort(grpc.StatusCode.INVALID_ARGUMENT, 'Xabar 4000 belgidan oshmasin')
        self._chat_pair(req.project_id, req.student_id, req.owner, req.sender_id, ctx)
        msg={'id':str(uuid.uuid4()),'project_id':req.project_id,'student_id':req.student_id,'owner':req.owner,'sender_id':req.sender_id,'sender_name':req.sender_name,'text':text,'created_at':datetime.now(timezone.utc).isoformat()}
        data['messages'].append(msg); save()
        return pb.ChatMessage(message_id=msg['id'],project_id=msg['project_id'],student_id=msg['student_id'],owner=msg['owner'],sender_id=msg['sender_id'],sender_name=msg['sender_name'],text=msg['text'],created_at=msg['created_at'])

    def ListChatMessages(self, req, ctx):
        self._chat_pair(req.project_id, req.student_id, req.owner, req.requester_id, ctx)
        rows=[m for m in data['messages'] if m['project_id']==req.project_id and m['student_id']==req.student_id and m['owner']==req.owner]
        return pb.ChatMessageList(messages=[pb.ChatMessage(message_id=m['id'],project_id=m['project_id'],student_id=m['student_id'],owner=m['owner'],sender_id=m['sender_id'],sender_name=m['sender_name'],text=m['text'],created_at=m['created_at']) for m in rows])

    def GetRecommendedProjects(self, req, ctx):
        student=data['students'].get(req.student_id)
        if not student: ctx.abort(grpc.StatusCode.NOT_FOUND,'Talaba profili topilmadi')
        rows=[project_msg(x,student.get('skills',[])) for x in data['projects']]
        rows.sort(key=lambda p:p.match_score,reverse=True)
        if student.get('skills'): rows=[p for p in rows if p.match_score > 0]
        return pb.ProjectList(projects=rows)
def serve():
    server=grpc.server(futures.ThreadPoolExecutor(max_workers=12)); rpc.add_EduBridgeRpcServicer_to_server(Service(),server)
    server.add_insecure_port('127.0.0.1:50051'); server.start(); print('gRPC server: 127.0.0.1:50051'); server.wait_for_termination()
if __name__=='__main__': serve()
