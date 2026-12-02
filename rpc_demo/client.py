"""EduBridge gRPC server bilan aloqa qiluvchi sinov mijozi."""
import grpc
import edubridge_pb2
import edubridge_pb2_grpc


def main():
    with grpc.insecure_channel("localhost:50051") as channel:
        stub = edubridge_pb2_grpc.EduBridgeRpcStub(channel)

        profile = stub.GetStudentProfile(
            edubridge_pb2.StudentRequest(student_id="ST-001")
        )
        print(f"Talaba: {profile.full_name}")
        print("Ko'nikmalar:", ", ".join(profile.skills))

        recommendations = stub.GetRecommendedProjects(
            edubridge_pb2.StudentRequest(student_id="ST-001")
        )
        print("\nTavsiya etilgan loyihalar:")
        for project in recommendations.projects:
            print(f"- {project.title}: {project.match_score}%")

if __name__ == "__main__":
    main()
