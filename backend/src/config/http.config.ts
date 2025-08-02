/**
 * Cấu hình mã trạng thái HTTP tiêu chuẩn
 * Dùng để đồng bộ và dễ quản lý các mã phản hồi HTTP trong toàn bộ ứng dụng
 */
const httpConfig = () => ({
  // Phản hồi thành công
  OK: 200, // Yêu cầu thành công, trả về dữ liệu (GET, POST thành công)
  CREATED: 201, // Dữ liệu đã được tạo thành công (thường dùng với POST)
  ACCEPTED: 202, // Yêu cầu đã được chấp nhận, nhưng chưa xử lý xong
  NO_CONTENT: 204, // Yêu cầu thành công, nhưng không có nội dung trả về (DELETE)

  // Lỗi phía client
  BAD_REQUEST: 400, // Dữ liệu gửi lên không hợp lệ
  UNAUTHORIZED: 401, // Chưa xác thực hoặc xác thực không hợp lệ
  FORBIDDEN: 403, // Đã xác thực nhưng không có quyền truy cập
  NOT_FOUND: 404, // Không tìm thấy tài nguyên
  METHOD_NOT_ALLOWED: 405, // Phương thức HTTP không được hỗ trợ
  CONFLICT: 409, // Dữ liệu xung đột (ví dụ: trùng dữ liệu)
  UNPROCESSABLE_ENTITY: 422, // Dữ liệu hợp lệ nhưng không xử lý được (thường dùng cho validation nâng cao)
  TOO_MANY_REQUESTS: 429, // Gửi quá nhiều yêu cầu trong thời gian ngắn (thường dùng cho rate limiting)

  // Lỗi phía server
  INTERNAL_SERVER_ERROR: 500, // Lỗi bên trong server
  NOT_IMPLEMENTED: 501, // Chức năng chưa được triển khai
  BAD_GATEWAY: 502, // Server nhận phản hồi lỗi từ upstream server
  SERVICE_UNAVAILABLE: 503, // Server tạm thời không sẵn sàng (do bảo trì hoặc quá tải)
  GATEWAY_TIMEOUT: 504, // Quá thời gian chờ phản hồi từ upstream server
});

/**
 * Biến export ra dùng trong toàn dự án để tránh viết "số cứng" (magic number)
 */
export const HTTPSTATUS = httpConfig();

/**
 * Kiểu dữ liệu đại diện cho tất cả các giá trị mã trạng thái HTTP
 * Dùng để đảm bảo type safety trong TypeScript
 */
export type HttpStatusCodeType = (typeof HTTPSTATUS)[keyof typeof HTTPSTATUS];
