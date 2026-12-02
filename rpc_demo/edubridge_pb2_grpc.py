# Generated-compatible gRPC bindings for edubridge.proto.
import grpc
import edubridge_pb2 as edubridge__pb2
_METHODS=[
('GetStudentProfile','StudentRequest','StudentProfile'),('UpsertStudentProfile','StudentProfileInput','StudentProfile'),
('ListProjects','Empty','ProjectList'),('CreateProject','ProjectInput','Project'),
('SubmitApplication','ApplicationInput','Application'),('ListApplications','ApplicationQuery','ApplicationList'),
('UpdateApplicationStatus','ApplicationStatusInput','Application'),('GetRecommendedProjects','StudentRequest','ProjectList'),
('SendChatMessage','ChatMessageInput','ChatMessage'),('ListChatMessages','ChatQuery','ChatMessageList')]
class EduBridgeRpcStub:
    def __init__(self, channel):
        for name, req, resp in _METHODS:
            setattr(self,name,channel.unary_unary('/edubridge.EduBridgeRpc/'+name,request_serializer=getattr(edubridge__pb2,req).SerializeToString,response_deserializer=getattr(edubridge__pb2,resp).FromString))
class EduBridgeRpcServicer: pass
def add_EduBridgeRpcServicer_to_server(servicer, server):
    handlers={}
    for name, req, resp in _METHODS:
        handlers[name]=grpc.unary_unary_rpc_method_handler(getattr(servicer,name),request_deserializer=getattr(edubridge__pb2,req).FromString,response_serializer=getattr(edubridge__pb2,resp).SerializeToString)
    server.add_generic_rpc_handlers((grpc.method_handlers_generic_handler('edubridge.EduBridgeRpc',handlers),))
