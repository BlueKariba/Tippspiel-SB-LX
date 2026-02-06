import { isAdminAuthenticated } from '../lib/adminAuth';
import AdminPanel from '../components/AdminPanel';
import AdminLogin from '../components/AdminLogin';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  const isAuthed = isAdminAuthenticated();
  return isAuthed ? <AdminPanel /> : <AdminLogin />;
}
