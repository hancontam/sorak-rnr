import { CalendarDays } from 'lucide-react-native';

import { DataState } from '@/components/shared/DataState';
import { useTranslation } from '@/shared/i18n/useLanguage';

export function ScheduleState({ loadingLabel, ...props }) {
  const t = useTranslation();
  return (
    <DataState
      icon={CalendarDays}
      loadingLabel={loadingLabel || t('Đang tải thời khóa biểu…')}
      {...props}
    />
  );
}
