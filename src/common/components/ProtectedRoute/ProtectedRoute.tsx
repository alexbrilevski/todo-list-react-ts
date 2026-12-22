import type { FC, ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

type ProtectedRouteProps = {
  isAllowed: boolean,
  redirectPath: string,
  children?: ReactNode,
};

// Renders its children (or nested routes) only when allowed, otherwise redirects
const ProtectedRoute: FC<ProtectedRouteProps> = ({ isAllowed, redirectPath, children }) => {
  if (!isAllowed) {
    return <Navigate to={redirectPath} replace />;
  }

  return children ?? <Outlet />;
};

export default ProtectedRoute;
