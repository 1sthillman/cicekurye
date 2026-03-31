import { useAuth } from '@/store';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationPopupContainer } from './NotificationPopup';

export function NotificationSystem() {
  const { user } = useAuth();
  const { popupNotifications, removePopup } = useNotifications(user?.id);

  return (
    <NotificationPopupContainer
      notifications={popupNotifications}
      onClose={removePopup}
    />
  );
}
