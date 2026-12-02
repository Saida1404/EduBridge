# Generated-compatible protobuf module for edubridge.proto.
from google.protobuf import descriptor_pb2, descriptor_pool
from google.protobuf.internal import builder

_fd = descriptor_pb2.FileDescriptorProto()
_fd.name = 'edubridge.proto'; _fd.package = 'edubridge'; _fd.syntax = 'proto3'
def _msg(name, fields):
    m=_fd.message_type.add(); m.name=name
    for fname,num,typ,repeated in fields:
        f=m.field.add(); f.name=fname; f.number=num
        f.label=3 if repeated else 1; f.type=typ
S=descriptor_pb2.FieldDescriptorProto.TYPE_STRING
I=descriptor_pb2.FieldDescriptorProto.TYPE_INT32
M=descriptor_pb2.FieldDescriptorProto.TYPE_MESSAGE
_msg('Empty',[])
_msg('StudentRequest',[('student_id',1,S,False)])
_msg('StudentProfileInput',[('student_id',1,S,False),('full_name',2,S,False),('skills',3,S,True),('role',4,S,False)])
_msg('StudentProfile',[('student_id',1,S,False),('full_name',2,S,False),('skills',3,S,True),('role',4,S,False)])
_msg('ProjectInput',[('title',1,S,False),('company',2,S,False),('category',3,S,False),('level',4,S,False),('description',5,S,False),('deadline',6,S,False),('owner',7,S,False),('required_skills',8,S,True)])
_msg('Project',[('project_id',1,S,False),('title',2,S,False),('company',3,S,False),('category',4,S,False),('level',5,S,False),('description',6,S,False),('deadline',7,S,False),('owner',8,S,False),('required_skills',9,S,True),('match_score',10,I,False)])
_msg('ProjectList',[('projects',1,M,True)]); _fd.message_type[-1].field[0].type_name='.edubridge.Project'
_msg('ApplicationInput',[('project_id',1,S,False),('student_id',2,S,False),('student_name',3,S,False)])
_msg('ApplicationQuery',[('student_id',1,S,False),('owner',2,S,False)])
_msg('ApplicationStatusInput',[('application_id',1,S,False),('owner',2,S,False),('status',3,S,False)])
_msg('Application',[('application_id',1,S,False),('project_id',2,S,False),('student_id',3,S,False),('student_name',4,S,False),('status',5,S,False),('created_at',6,S,False)])
_msg('ApplicationList',[('applications',1,M,True)]); _fd.message_type[-1].field[0].type_name='.edubridge.Application'
_msg('ChatQuery',[('project_id',1,S,False),('student_id',2,S,False),('owner',3,S,False),('requester_id',4,S,False)])
_msg('ChatMessageInput',[('project_id',1,S,False),('student_id',2,S,False),('owner',3,S,False),('sender_id',4,S,False),('sender_name',5,S,False),('text',6,S,False)])
_msg('ChatMessage',[('message_id',1,S,False),('project_id',2,S,False),('student_id',3,S,False),('owner',4,S,False),('sender_id',5,S,False),('sender_name',6,S,False),('text',7,S,False),('created_at',8,S,False)])
_msg('ChatMessageList',[('messages',1,M,True)]); _fd.message_type[-1].field[0].type_name='.edubridge.ChatMessage'
svc=_fd.service.add(); svc.name='EduBridgeRpc'
methods=[('GetStudentProfile','StudentRequest','StudentProfile'),('UpsertStudentProfile','StudentProfileInput','StudentProfile'),('ListProjects','Empty','ProjectList'),('CreateProject','ProjectInput','Project'),('SubmitApplication','ApplicationInput','Application'),('ListApplications','ApplicationQuery','ApplicationList'),('UpdateApplicationStatus','ApplicationStatusInput','Application'),('GetRecommendedProjects','StudentRequest','ProjectList'),('SendChatMessage','ChatMessageInput','ChatMessage'),('ListChatMessages','ChatQuery','ChatMessageList')]
for name,inp,out in methods:
    m=svc.method.add(); m.name=name; m.input_type='.edubridge.'+inp; m.output_type='.edubridge.'+out
DESCRIPTOR=descriptor_pool.Default().AddSerializedFile(_fd.SerializeToString())
builder.BuildMessageAndEnumDescriptors(DESCRIPTOR, globals())
builder.BuildTopDescriptorsAndMessages(DESCRIPTOR, 'edubridge_pb2', globals())
