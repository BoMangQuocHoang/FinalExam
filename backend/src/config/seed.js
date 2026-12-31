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
    { email: 'minh.quan@onboardflow.local' },
    {
      name: 'Trần Minh Quân',
      email: 'minh.quan@onboardflow.local',
      passwordHash: empHash,
      role: 'EMPLOYEE',
      department: 'Kỹ thuật Phần mềm',
      jobTitle: 'Kỹ sư Backend',
      avatarUrl: '/images/mentor-2.jpg',
    }
  );

  const empB = await upsertUser(
    { email: 'ngoc.mai@onboardflow.local' },
    {
      name: 'Vũ Ngọc Mai',
      email: 'ngoc.mai@onboardflow.local',
      passwordHash: empHash,
      role: 'EMPLOYEE',
      department: 'Thiết kế Sản phẩm',
      jobTitle: 'Product Designer',
      avatarUrl: '/images/mentor-1.jpg',
    }
  );

  const empC = await upsertUser(
    { email: 'hoang.long@onboardflow.local' },
    {
      name: 'Nguyễn Hoàng Long',
      email: 'hoang.long@onboardflow.local',
      passwordHash: empHash,
      role: 'EMPLOYEE',
      department: 'Kỹ thuật Phần mềm',
      jobTitle: 'Frontend Engineer',
      avatarUrl: '/images/mentor-2.jpg',
    }
  );

  const empD = await upsertUser(
    { email: 'thanh.tung@onboardflow.local' },
    {
      name: 'Lê Thanh Tùng',
      email: 'thanh.tung@onboardflow.local',
      passwordHash: empHash,
      role: 'EMPLOYEE',
      department: 'An toàn Thông tin',
      jobTitle: 'Security Analyst',
      avatarUrl: '/images/mentor-2.jpg',
    }
  );

  const empE = await upsertUser(
    { email: 'khanh.linh@onboardflow.local' },
    {
      name: 'Đỗ Khánh Linh',
      email: 'khanh.linh@onboardflow.local',
      passwordHash: empHash,
      role: 'EMPLOYEE',
      department: 'Nhân sự & Văn hóa',
      jobTitle: 'Chuyên viên Tuyển dụng',
      avatarUrl: '/images/mentor-1.jpg',
    }
  );

  const upsertMentor = async (doc) =>
    Mentor.findOneAndUpdate({ email: doc.email }, { $setOnInsert: doc }, { upsert: true, new: true });

  const mentorHr = await upsertMentor({
    name: 'Phạm Quốc Bảo',
    email: 'quoc.bao@onboardflow.local',
    department: 'Nhân sự & Văn hóa',
    title: 'People Partner',
    specialty: 'Văn hóa doanh nghiệp, phúc lợi và quy trình hội nhập 30 ngày đầu',
    avatarUrl: '/images/mentor-2.jpg',
    isActive: true,
  });

  const mentorTech = await upsertMentor({
    name: 'Đặng Hoàng Nam',
    email: 'hoang.nam@onboardflow.local',
    department: 'Kỹ thuật Phần mềm',
    title: 'Principal Software Engineer',
    specialty: 'Kiến trúc hệ thống, quy chuẩn Git và môi trường phát triển',
    avatarUrl: '/images/mentor-2.jpg',
    isActive: true,
  });

  const mentorSec = await upsertMentor({
    name: 'Bùi Thu Thảo',
    email: 'thu.thao@onboardflow.local',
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

  if (tasks.length >= 4) {
    const seedSubs = [
      // Trần Minh Quân (1 APPROVED, 1 SUBMITTED)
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
      // Vũ Ngọc Mai (2 APPROVED, 1 SUBMITTED)
      {
        taskId: tasks[0]._id,
        employeeId: empB._id,
        evidenceNote: 'Đã kích hoạt email nội bộ, Figma tổ chức và VPN truy cập thư viện Design System.',
        evidenceUrl: '/docs/minh-chung-setup-vpn.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Đã xác nhận đầy đủ tài khoản thiết kế và VPN.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[1]._id,
        employeeId: empB._id,
        evidenceNote: 'Đã bật xác thực 2FA trên ứng dụng Authenticator và đạt 100% bài kiểm tra bảo mật.',
        evidenceUrl: '/docs/minh-chung-2fa-baomat.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Đạt chuẩn bảo mật nội bộ.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[2]._id,
        employeeId: empB._id,
        evidenceNote: 'Đã hoàn thành buổi trao đổi 1-1 với Mentor Phạm Quốc Bảo và ghi chú quy trình sprint.',
        evidenceUrl: '/docs/so-tay-hoi-nhap-2026.html',
        employeeConfirmed: true,
        status: 'SUBMITTED',
      },
      // Nguyễn Hoàng Long (3 APPROVED, 1 SUBMITTED)
      {
        taskId: tasks[0]._id,
        employeeId: empC._id,
        evidenceNote: 'Đã cài đặt SSH key Ed25519, clone repo frontend và kiểm tra VPN staging thành công.',
        evidenceUrl: '/docs/minh-chung-setup-vpn.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Cấu hình chuẩn theo hướng dẫn kỹ thuật.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[1]._id,
        employeeId: empC._id,
        evidenceNote: 'Đã kích hoạt 2FA trên GitHub, email nội bộ và hoàn tất khóa đào tạo bảo mật.',
        evidenceUrl: '/docs/minh-chung-2fa-baomat.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Hợp lệ, đã xác nhận.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[2]._id,
        employeeId: empC._id,
        evidenceNote: 'Đã họp 1-1 cùng Mentor và tham gia buổi giới thiệu văn hóa nhóm Frontend.',
        evidenceUrl: '/docs/so-tay-hoi-nhap-2026.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Mentor xác nhận đã hoàn thành tốt.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[3]._id,
        employeeId: empC._id,
        evidenceNote: 'Đã chạy dự án mẫu local, pass 100% test và mở Pull Request #14 chờ review.',
        evidenceUrl: '/docs/huong-dan-git-va-pr.html',
        employeeConfirmed: true,
        status: 'SUBMITTED',
      },
      // Lê Thanh Tùng (2 APPROVED, 1 SUBMITTED, 1 REJECTED)
      {
        taskId: tasks[0]._id,
        employeeId: empD._id,
        evidenceNote: 'Đã hoàn tất thiết lập email, SSH Git và kết nối VPN quản trị an ninh.',
        evidenceUrl: '/docs/minh-chung-setup-vpn.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Đạt yêu cầu.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[1]._id,
        employeeId: empD._id,
        evidenceNote: 'Đã bật 2FA phần cứng và hoàn tất checklist tuân thủ an toàn thông tin.',
        evidenceUrl: '/docs/minh-chung-2fa-baomat.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Minh chứng rõ ràng, đạt chuẩn.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[2]._id,
        employeeId: empD._id,
        evidenceNote: 'Đã gặp gỡ Mentor Bùi Thu Thảo và hoàn thành tài liệu quy trình phản ứng sự cố.',
        evidenceUrl: '/docs/chinh-sach-bao-mat-2fa.html',
        employeeConfirmed: true,
        status: 'SUBMITTED',
      },
      {
        taskId: tasks[3]._id,
        employeeId: empD._id,
        evidenceNote: 'Đã chạy dự án mẫu trên máy cá nhân.',
        evidenceUrl: '',
        employeeConfirmed: true,
        status: 'REJECTED',
        reviewNote: 'Vui lòng đính kèm thêm link Pull Request hoặc ảnh chụp kết quả chạy kiểm thử.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      // Đỗ Khánh Linh (4 APPROVED — 100% Hoàn thành)
      {
        taskId: tasks[0]._id,
        employeeId: empE._id,
        evidenceNote: 'Đã kích hoạt email công ty, VPN và hoàn tất hồ sơ nhân sự điện tử.',
        evidenceUrl: '/docs/minh-chung-setup-vpn.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Hoàn tất đầy đủ.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[1]._id,
        employeeId: empE._id,
        evidenceNote: 'Đã bật 2FA bảo vệ tài khoản ATS và hoàn thành khóa đào tạo bảo mật dữ liệu ứng viên.',
        evidenceUrl: '/docs/minh-chung-2fa-baomat.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Đạt chuẩn bảo mật.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[2]._id,
        employeeId: empE._id,
        evidenceNote: 'Đã trao đổi 1-1 với Mentor Phạm Quốc Bảo và nắm rõ quy trình phỏng vấn nội bộ.',
        evidenceUrl: '/docs/so-tay-hoi-nhap-2026.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Đã nghiệm thu đạt.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
      {
        taskId: tasks[3]._id,
        employeeId: empE._id,
        evidenceNote: 'Đã hoàn thành quy trình thử nghiệm tiếp nhận hồ sơ đầu tiên cùng nhóm HR.',
        evidenceUrl: '/docs/chinh-sach-phuc-loi.html',
        employeeConfirmed: true,
        status: 'APPROVED',
        reviewNote: 'Xuất sắc! Hoàn thành 100% lộ trình hội nhập.',
        reviewedBy: admin._id,
        reviewedAt: new Date(),
      },
    ];

    for (const s of seedSubs) {
      const exists = await Submission.findOne({ taskId: s.taskId, employeeId: s.employeeId });
      if (!exists) {
        await Submission.create(s);
      }
    }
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
