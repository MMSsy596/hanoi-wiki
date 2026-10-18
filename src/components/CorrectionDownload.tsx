import {download} from '../domain/engine';
export function CorrectionDownload({entryId='',title=''}:{entryId?:string;title?:string}) {
 return <div>
  <p>Repo đang riêng tư; khách chưa được cấp quyền không thể gửi GitHub Issues. Tải mẫu, điền nguồn và gửi thủ công cho người đã giới thiệu ứng dụng. Chưa có kênh tiếp nhận công khai được chủ dự án xác nhận.</p>
  <button className="btn secondary" onClick={()=>download('chot-keo-dinh-chinh.txt',`Mã nội dung: ${entryId}\nTên nội dung: ${title}\nThông tin cần sửa:\nNguồn đối chiếu (URL):\nNgày xem nguồn:\n\nKhông ghi số điện thoại, GPS, lịch cá nhân hoặc thông tin nhạy cảm. Mẫu chỉ tải về thiết bị; ứng dụng không tự gửi.`, 'text/plain;charset=utf-8')}>Tải mẫu đính chính</button>
 </div>;
}
