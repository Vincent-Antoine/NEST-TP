/** Alignés sur libs/common/proto/courses.proto */
export interface PurchaseCourseGrpcRequest {
  courseId: string;
  userId: string;
  amount: number;
}

export interface PurchaseCourseGrpcResponse {
  message: string;
  data?: PurchaseCourseGrpcRequest;
}
