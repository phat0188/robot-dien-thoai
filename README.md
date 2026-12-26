# Robot Tí

Web app biến điện thoại Android thành "bộ não" của một robot nhỏ: có khuôn mặt, nhận ra chủ nhân, trò chuyện bằng tiếng Việt và lái xe qua Bluetooth.

## Chức năng

- Đôi mắt biết chớp, liếc theo người và đổi cảm xúc.
- Nhận diện chủ nhân bằng camera trước, chào đúng tên. Dữ liệu khuôn mặt chỉ lưu trong điện thoại.
- Trò chuyện trực tiếp bằng giọng nói với Gemini Live.
- Đi theo chủ, quay, tiến, lùi, dừng bằng giọng nói hoặc nút bấm.
- Nuôi cá 3D: cá bơi theo mặt và ngón tay, biết đói, chăm bằng tay hoặc giọng nói.
- Gửi lệnh qua Bluetooth xuống mạch Yolo UNO.

## Chạy thử

1. Mở trang bằng Chrome trên Android, địa chỉ phải là `https://`.
2. Dán khóa Gemini lấy ở [Google AI Studio](https://aistudio.google.com/apikey). Khóa chỉ lưu trong điện thoại.
3. Bấm **Đánh thức robot**, cho phép micro và camera.

**Không ghi khóa Gemini vào bất kỳ file nào trong kho này.**

Hướng dẫn chi tiết nằm trong [HUONG_DAN.txt](HUONG_DAN.txt).

## Các file chính

| File | Nội dung |
|---|---|
| `index.html` | Giao diện |
| `app.js` | Khuôn mặt, nhận diện, di chuyển, Bluetooth |
| `tructiep.js`, `micro.js` | Trò chuyện trực tiếp với Gemini Live |
| `dongho.js`, `troi/` | Đồng hồ thời tiết, số liệu [Open-Meteo](https://open-meteo.com) (CC BY 4.0) |
| `matti.js` | Mặt Tí: 18 biểu cảm, vuốt, giữ, lắc |
| `hocbai.js` | Giờ học: lịch nhắc, đếm ngược học và nghỉ, số phút đã học |
| `thuao.js` | Thú ảo nét neon: 8 con, nở trứng, chăm sóc, trò hứng quà |
| `beca.js`, `bien_hinh.js` | Bể cá đại dương nét neon: nuôi cá, tàu thuyền, câu cá |
| `sw.js` | Lưu sẵn trang để mở khi mất mạng |
| `lib/`, `model/` | Thư viện và mô hình nhận diện khuôn mặt [face-api](https://github.com/vladmandic/face-api) (giấy phép MIT) |

## Lệnh gửi xuống Yolo UNO

`x,<bánh trái>,<bánh phải>,<servo xoay>,<servo gật>`

Bánh xe từ -99 đến 99, servo xoay từ 20 đến 160, servo gật từ 80 đến 115. Mạch phải tự dừng bánh nếu quá 0,8 giây không nhận được lệnh.

## Canh lửa

`lualoi.js` tìm vùng có màu lửa, đo 20 đặc trưng trong khoảng 1,6 giây rồi chấm điểm bằng hồi quy logistic. Phần học sẵn dùng [FURG Fire Dataset](https://github.com/steffensbola/furg-fire-dataset) (Hüttner, Steffens và cộng sự) và [Intel sample-videos](https://github.com/intel-iot-devkit/sample-videos). Chỉ là phần minh họa, không thay đầu báo cháy.

## Trông người té ngã

`dangloi.js` dùng MoveNet Lightning (Google, Apache 2.0; bản chuyển đổi trong [@vladmandic/human-models](https://github.com/vladmandic/human-models), MIT) để tìm 17 điểm trên cơ thể, rồi hồi quy logistic trên 9 con số tả tư thế. Phần phân biệt nằm được học và thử trên video té ngã mô phỏng. `tenga.js` hỏi thăm trước khi báo động. Chỉ là phần minh họa, không thay người chăm sóc.

## Xem từ xa

`xem.html` nhận hình từ robot bằng WebRTC. Hai máy tìm nhau qua máy chủ MQTT công cộng (EMQX, HiveMQ, Eclipse), tin nhắn mã hóa AES-GCM bằng khóa tạo từ mã ghép đôi và mã PIN. Robot luôn báo khi có người xem. Mã QR: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), MIT.
