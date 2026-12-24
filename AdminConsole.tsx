import React from 'react';
import { ShieldCheck, Users, Database, AlertTriangle, FileText } from 'lucide-react';
import { AppState } from '../types';
import { LOGIC_BANK } from './LogicDimension';

interface Props {
  state: AppState;
}

export const AdminConsole: React.FC<Props> = ({ state }) => {
  const isAdmin = state.user?.role === 'admin';

  if (!isAdmin) {
    return (
      <div className="glass-panel rounded-2xl p-8 max-w-xl text-center space-y-3">
        <ShieldCheck className="w-10 h-10 text-amber-400 mx-auto" />
        <h2 className="text-xl font-display font-bold text-white">Khu vực Quản trị (Admin)</h2>
        <p className="text-sm text-slate-400">
          Bạn cần đăng nhập bằng tài khoản có quyền <strong>admin</strong> (có thể chọn vai trò Admin khi đăng nhập cục bộ để kiểm thử) để truy cập bảng điều khiển quản trị.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-slate-400">Role-Based Access • Admin</p>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mt-1">Admin Console</h2>
        <p className="text-sm text-slate-400 mt-1">Quản lý nội dung khoa học, câu hỏi, thành tích và theo dõi trạng thái hệ thống.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-cyan-400" /> Tài khoản phiên</span>
          <p className="text-2xl font-display font-bold text-white mt-2">{state.user ? 1 : 0}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-blue-400" /> Câu hỏi Logic</span>
          <p className="text-2xl font-display font-bold text-white mt-2">{LOGIC_BANK.length}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-emerald-400" /> Lượt lưu trữ</span>
          <p className="text-2xl font-display font-bold text-white mt-2">{state.attempts.length}</p>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Lỗi hệ thống</span>
          <p className="text-2xl font-display font-bold text-white mt-2">0</p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
        <h3 className="font-display font-semibold text-white mb-4">Ngân hàng Câu hỏi Logic Dimension</h3>
        <table className="w-full text-left text-xs min-w-[520px]">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-4">ID</th>
              <th className="py-2 pr-4">Danh mục</th>
              <th className="py-2 pr-4">Độ khó</th>
              <th className="py-2">Đáp án</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-slate-200">
            {LOGIC_BANK.map((q) => (
              <tr key={q.id}>
                <td className="py-2.5 pr-4 font-mono text-cyan-400">{q.id}</td>
                <td className="py-2.5 pr-4">{q.category}</td>
                <td className="py-2.5 pr-4">Cấp {q.difficulty}</td>
                <td className="py-2.5">{q.answer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
