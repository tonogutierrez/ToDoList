import { useAuth } from "../context/AuthContext";
import Icon from "./Icon";

export default function Header({ onOpenProfile }) {
  const { user, logout } = useAuth();
  const initial = user.name.trim().charAt(0).toUpperCase();

  return (
    <header className="header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-logo"><Icon name="lock" size={20} /></span>
          LockedIn
        </div>
        <div className="header-actions">
          <button className="user-chip" onClick={onOpenProfile} title="Mi perfil">
            <span className="avatar">{initial}</span>
            <span className="user-name">{user.name}</span>
          </button>
          <button className="icon-btn" onClick={logout} title="Cerrar sesión" aria-label="Cerrar sesión">
            <Icon name="logout" />
          </button>
        </div>
      </div>
    </header>
  );
}
