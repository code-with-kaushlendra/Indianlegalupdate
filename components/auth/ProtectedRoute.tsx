
import * as rrd from 'react-router-dom';
import { useAuth } from './AuthContext.tsx';

const ProtectedRoute: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gold"></div>
            </div>
        );
    }

    return user ? <rrd.Outlet /> : <rrd.Navigate to="/login" replace />;
};

export default ProtectedRoute;