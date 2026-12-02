"""Ishlayotgan gRPC serverga ulanishni tekshirish uchun: python rpc_demo/test_rpc.py"""
import grpc
import edubridge_pb2 as pb
import edubridge_pb2_grpc as rpc

with grpc.insecure_channel('127.0.0.1:50051') as channel:
    grpc.channel_ready_future(channel).result(timeout=5)
    stub=rpc.EduBridgeRpcStub(channel)
    profile=stub.UpsertStudentProfile(pb.StudentProfileInput(student_id='smoke-test@edubridge.local',full_name='Sinov Talaba',skills=['python','sql'],role='student'),timeout=5)
    projects=stub.ListProjects(pb.Empty(),timeout=5)
    recommendations=stub.GetRecommendedProjects(pb.StudentRequest(student_id=profile.student_id),timeout=5)
    created=stub.CreateProject(pb.ProjectInput(title='Status sinov loyihasi',company='EduBridge Test',category='IT',level='Boshlangich',description='Ariza holatini tekshirish',deadline='2026-12-31',owner='test-company@edubridge.local',required_skills=['python']),timeout=5)
    application=stub.SubmitApplication(pb.ApplicationInput(project_id=created.project_id,student_id=profile.student_id,student_name=profile.full_name),timeout=5)
    updated=stub.UpdateApplicationStatus(pb.ApplicationStatusInput(application_id=application.application_id,owner='test-company@edubridge.local',status='Qabul qilindi'),timeout=5)
    assert profile.full_name=='Sinov Talaba'
    assert len(projects.projects)>0
    print('Profil RPC: OK')
    print('Loyihalarni olish RPC:',len(projects.projects),'ta loyiha')
    print('AI Project Matcher RPC:',[(p.title,p.match_score) for p in recommendations.projects])
    assert updated.status=='Qabul qilindi'
    print('Ariza holatini yangilash RPC: OK ->',updated.status)
    print('Sinov muvaffaqiyatli yakunlandi.')
