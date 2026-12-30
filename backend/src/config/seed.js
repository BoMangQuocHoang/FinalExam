const bcrypt = require('bcryptjs');
const env = require('./env');
const { connectDB } = require('./db');
const User = require('../models/User');
const Mentor = require('../models/Mentor');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Question = require('../models/Question');
const Department = require('../models/Department');
const Document = require('../models/Document');

async function seedDatabase({ reset = false } = {}) {
  await connectDB();

  if (reset) {
    await Promise.all([
      Question.deleteMany({}),
      Submission.deleteMany({}),
      Task.deleteMany({}),
      Mentor.deleteMany({}),
      Document.deleteMany({}),
      Department.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const adminHash = await bcrypt.hash(env.demoAdminPassword, 10);
  const empHash = await bcrypt.hash(env.demoEmployeePassword, 10);

  const upsertUser = async (filter, doc) =>
    User.findOneAndUpdate(filter, { $setOnInsert: doc }, { upsert: true, new: true });

  const admin = await upsertUser(
    { email: 'admin@onboardflow.local' },
    {
      name: 'Lê Thị Hồng Hạnh',
      email: 'admin@onboardflow.local',
      passwordHash: adminHash,
      role: 'ADMIN',
      department: 'Nhân sự & Văn hóa',
      jobTitle: 'Trưởng nhóm Hội nhập',
      avatarUrl: '/images/mentor-1.jpg',
    }
  );

  const empA = await upsertUser(
    { email: 'an.nguyen@onboardflow.local' },
    {
      name: 'Trần Minh Quân',
      email: 'an.nguyen@onboardflow.local',
      passwordHash: empHash,
      role: 'EMPLOYEE',
      department: 'Kỹ thuật Phần mềm',
      jobTitle: 'Kỹ sư Backend',
      avatarUrl: '/images/mentor-2.jpg',
    }
  );

  await upsertUser(
    { email: 'binh.tran@onboardflow.local' },
    {
      name: 'Vũ Ngọc Mai',
      email: 'binh.tran@onboardflow.local',
      passwordHash: empHash,
      role: 'EMPLOYEE',
      department: 'Thiết kế Sản phẩm',
      jobTitle: 'Product Designer',
      avatarUrl: '/images/mentor-1.jpg',
    }
  );

  const upsertMentor = async (doc) =>
    Mentor.findOneAndUpdate({ email: doc.email }, { $setOnInsert: doc }, { upsert: true, new: true });

  const mentorHr = await upsertMentor({
    name: 'Phạm Quốc Bảo',
    email: 'linh.pham@onboardflow.local',
    department: 'Nhân sự & Văn hóa',
    title: 'People Partner',
    specialty: 'Văn hóa doanh nghiệp, phúc lợi và quy trình hội nhập 30 ngày đầu',
    avatarUrl: '/images/mentor-2.jpg',
    isActive: true,
  });

  const mentorTech = await upsertMentor({
    name: 'Đặng Hoàng Nam',
    email: 'duc.hoang@onboardflow.local',
    department: 'Kỹ thuật Phần mềm',
    title: 'Principal Software Engineer',
    specialty: 'Kiến trúc hệ thống, quy chuẩn Git và môi trường phát triển',
    avatarUrl: '/images/mentor-2.jpg',
    isActive: true,
  });

  const mentorSec = await upsertMentor({
    name: 'Bùi Thu Thảo',
    email: 'tuan.vu@onboardflow.local',
    department: 'An toàn Thông tin',
    title: 'Chuyên gia Bảo mật',
    specialty: 'Bảo mật tài khoản, xác thực 2FA và phân loại dữ liệu nội bộ',
    avatarUrl: '/images/mentor-1.jpg',
    isActive: true,
  });

  const existingTasks = await Task.countDocuments();
  let tasks = [];
  if (existingTasks === 0) {
    tasks = await Task.insertMany([
      {
        title: 'Thiết lập email nội bộ, SSH Git và VPN công ty',
        category: 'SETUP',
        description:
          'Kích hoạt tài khoản email, cấu hình khóa SSH cho kho mã nguồn Git và kiểm tra kết nối VPN thành công.',
        mentorId: mentorTech._id,
        dueDays: 1,
        isPublished: true,
        imageUrl: '/images/office-desk.jpg',
      },
      {
        title: 'Hoàn thành đào tạo Bảo mật & bật xác thực 2FA',
        category: 'SECURITY',
        description:
          'Bật xác thực hai yếu tố trên trình quản lý mật khẩu, đọc quy định bảo vệ dữ liệu và xác nhận tuân thủ.',
        mentorId: mentorSec._id,
        dueDays: 2,
        isPublished: true,
        imageUrl: '/images/hero-onboarding.jpg',
      },
      {
        title: 'Trao đổi 1-1 với Mentor và tìm hiểu văn hóa đội ngũ',
        category: 'CULTURE',
        description:
          'Gặp gỡ người hướng dẫn phụ trách, nắm nhịp họp tuần, kênh giao tiếp nội bộ và quy tắc phối hợp nhóm.',
        mentorId: mentorHr._id,
        dueDays: 3,
        isPublished: true,
        imageUrl: '/images/task-culture.jpg',
      },
      {
        title: 'Chạy dự án mẫu trên máy cá nhân và gửi Pull Request đầu tiên',
        category: 'ROLE',
        description:
          'Cài đặt môi trường local, chạy bộ kiểm thử đạt yêu cầu và mở Pull Request đầu tiên để Mentor đánh giá.',
        mentorId: mentorTech._id,
        dueDays: 5,
        isPublished: true,
        imageUrl: '/images/task-coding.jpg',
      },
      {
        title: 'Khảo sát trải nghiệm tuần đầu tiên (Bản nháp nội bộ)',
        category: 'CULTURE',
        description: 'Biểu mẫu thu thập phản hồi sau 7 ngày làm việc, đang rà soát trước khi công bố.',
        mentorId: mentorHr._id,
        dueDays: 7,
        isPublished: false,
        imageUrl: '/images/task-welcome.jpg',
      },
    ]);
  } else {
    tasks = await Task.find().sort({ createdAt: 1 });
  }

  if ((await Submission.countDocuments()) === 0 && tasks.length >= 3) {
    await Submission.insertMany([
      {
        taskId: tasks[0]._id,
        employeeId: empA._id,
        evidenceNote: 'Đã cấu hình xong khóa SSH cho Git nội bộ và kết nối VPN ổn định trên máy làm việc.',
        evidenceUrl: '/docs/minh-chung-setup-vpn.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Minh chứng đầy đủ, đã xác nhận tài khoản trên hệ thống Git.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[1]._id,
        employeeId: empA._id,
        evidenceNote: 'Đã bật 2FA cho email công ty và hoàn thành bài kiểm tra nhận thức bảo mật.',
        evidenceUrl: '/docs/minh-chung-2fa-baomat.html',
        employeeConfirmed: true,
        status: 'SUBMITTED',
      },
    ]);
  }

  if ((await Question.countDocuments()) === 0 && tasks.length >= 2) {
    await Question.insertMany([
      {
        taskId: tasks[0]._id,
        employeeId: empA._id,
        question: 'Máy mình dùng chip ARM thì cài phiên bản VPN client nào trong cổng IT nội bộ?',
        answer: 'Bạn tải bản WireGuard mới nhất trong cổng IT nội bộ và nhập file cấu hình đã gửi qua email nhé.',
        status: 'ANSWERED',
        answeredBy: admin._id,
        answeredAt: new Date(),
      },
      {
        taskId: tasks[1]._id,
        employeeId: empA._id,
        question: 'Minh chứng bật 2FA chỉ cần mã xác nhận hoàn thành khóa học hay cần ảnh màn hình?',
        status: 'OPEN',
      },
    ]);
  }

  if ((await Department.countDocuments()) === 0) {
    await Department.insertMany([
      { name: 'Kỹ thuật Phần mềm', code: 'ENG', managerName: 'Đặng Hoàng Nam', description: 'Phát triển sản phẩm, API và hạ tầng kỹ thuật.' },
      { name: 'Thiết kế Sản phẩm', code: 'DES', managerName: 'Lê Thị Hồng Hạnh', description: 'Nghiên cứu người dùng và thiết kế giao diện UI/UX.' },
      { name: 'Nhân sự & Văn hóa', code: 'HRP', managerName: 'Phạm Quốc Bảo', description: 'Tuyển dụng, hội nhập nhân viên mới và phúc lợi.' },
      { name: 'An toàn Thông tin', code: 'SEC', managerName: 'Bùi Thu Thảo', description: 'Bảo mật hệ thống, quản trị truy cập và tuân thủ.' },
    ]);
  }

  if ((await Document.countDocuments()) === 0) {
    await Document.insertMany([
      {
        title: 'Sổ tay hội nhập nhân viên mới 2026',
        category: 'HANDBOOK',
        department: 'Toàn công ty',
        summary: 'Tổng quan văn hóa làm việc, lộ trình 30 ngày đầu, giờ làm việc và đầu mối hỗ trợ.',
        fileUrl: '/docs/so-tay-hoi-nhap-2026.html',
        isPublished: true,
      },
      {
        title: 'Quy định bảo mật tài khoản & xác thực 2FA',
        category: 'POLICY',
        department: 'An toàn Thông tin',
        summary: 'Hướng dẫn sử dụng trình quản lý mật khẩu, SSH key Ed25519, VPN và nộp minh chứng 2FA.',
        fileUrl: '/docs/chinh-sach-bao-mat-2fa.html',
        isPublished: true,
      },
      {
        title: 'Chính sách phúc lợi, bảo hiểm và nghỉ phép',
        category: 'BENEFIT',
        department: 'Nhân sự & Văn hóa',
        summary: 'Thông tin gói bảo hiểm sức khỏe, trang bị thiết bị làm việc và quy trình đăng ký nghỉ phép.',
        fileUrl: '/docs/chinh-sach-phuc-loi.html',
        isPublished: true,
      },
      {
        title: 'Hướng dẫn quy trình Git, Code Review & Pull Request',
        category: 'GUIDE',
        department: 'Kỹ thuật Phần mềm',
        summary: 'Quy tắc đặt nhánh, commit chuẩn, chạy kiểm thử tự động và quy trình gửi PR cho Mentor.',
        fileUrl: '/docs/huong-dan-git-va-pr.html',
        isPublished: true,
      },
    ]);
  }

  return { admin, empA, tasks };
}

if (require.main === module) {
  const reset = process.argv.includes('--reset');
  seedDatabase({ reset })
    .then(() => {
      console.log('Seeded OnboardFlow database successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
