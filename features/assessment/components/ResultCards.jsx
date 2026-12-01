import { Image, View } from 'react-native';

import { AccountAvatar } from '@/components/shared/AccountAvatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/shared/i18n/useLanguage';

const ROSE = require('@/assets/images/rose.webp');
const LOTUS = require('@/assets/images/lotus.webp');

// Hoa hồng và hoa sen dùng đúng ảnh của web (rose.webp, lotus.webp).
function RoseCount({ count, max }) {
  const t = useTranslation();
  return (
    <View className="flex-row items-center gap-1 border border-border bg-muted/40 px-2 py-0.5">
      <Image source={ROSE} style={{ width: 14, height: 14 }} resizeMode="contain" />
      <Text className="font-mono text-xs font-semibold">
        {count}/{max} {t('hoa')}
      </Text>
    </View>
  );
}

function LotusMark() {
  const t = useTranslation();
  return (
    <Image
      source={LOTUS}
      accessibilityLabel={t('Bông Sen Cháu ngoan Bác Hồ')}
      style={{ width: 26, height: 26 }}
      resizeMode="contain"
    />
  );
}

function WeekRose({ given }) {
  const t = useTranslation();
  if (!given)
    return (
      <Badge variant="outline">
        <Text>{t('Chưa được tặng hoa')}</Text>
      </Badge>
    );
  return (
    <View className="flex-row items-center gap-1 border border-border bg-muted/40 px-2 py-0.5">
      <Image source={ROSE} style={{ width: 14, height: 14 }} resizeMode="contain" />
      <Text className="text-xs font-semibold">{t('Được tặng hoa')}</Text>
    </View>
  );
}

// Thẻ kết quả của một bé (màn PH): đầu thẻ có avatar, tên, mã và dấu kết quả bên phải.
function ResultCard({ title, code, avatarUrl, value, children }) {
  return (
    <Card className="gap-0 py-0">
      <View className="flex-row items-center gap-3 px-4 pb-3 pt-3.5">
        <AccountAvatar user={{ fullName: title, avatarUrl }} className="size-9" />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text numberOfLines={1} className="text-sm font-semibold">
            {title}
          </Text>
          {code ? <Text className="font-mono text-2xs text-muted-foreground">{code}</Text> : null}
        </View>
        {value}
      </View>
      {children}
    </Card>
  );
}

// Một dòng chỉ số: nhãn bên trái, giá trị mono bên phải; thiếu dữ liệu thì ghi rõ.
function Metric({ label, value, mono = true }) {
  const t = useTranslation();
  return (
    <View className="flex-row items-center justify-between gap-3 border-t border-border px-4 py-2.5">
      <Text className="min-w-0 flex-1 text-xs text-muted-foreground">{t(label)}</Text>
      <Text
        className={cn(
          'shrink text-right text-xs font-medium',
          value ? mono && 'font-mono' : 'text-muted-foreground'
        )}>
        {value || t('Chưa có dữ liệu')}
      </Text>
    </View>
  );
}

function percent(rate, count, total) {
  if (!Number.isFinite(rate) || !(total > 0)) return '';
  return Number.isInteger(count) ? `${rate}% · ${count}/${total}` : `${rate}%`;
}

function Notes({ label, value, fallback }) {
  const t = useTranslation();
  return (
    <View className="gap-1 border-t border-border px-4 py-3">
      <Text className="text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t(label)}
      </Text>
      <Text className={cn('text-xs leading-5', !value && 'text-muted-foreground')}>
        {value || t(fallback)}
      </Text>
    </View>
  );
}

export function MonthlyResultCard({ title, code, avatarUrl, record, week, maxRoses }) {
  const t = useTranslation();
  const stats = week && record?.weeklyStats?.[`week${week}`];
  const rose = week && record?.id ? record.weeks?.[`week${week}`] : null;
  const hasRoses = Number.isInteger(record?.rosesCount) && maxRoses > 0;
  const marks = week ? (
    rose === true || rose === false ? (
      <WeekRose given={rose} />
    ) : null
  ) : (
    <View className="flex-row items-center gap-2">
      {/* Đủ hoa hồng mới được hoa sen nên hoa sen đứng sau số hoa. */}
      {hasRoses ? <RoseCount count={record.rosesCount} max={maxRoses} /> : null}
      {record?.isLotus === true ? <LotusMark /> : null}
    </View>
  );
  return (
    <ResultCard title={title} code={code} avatarUrl={avatarUrl} value={marks}>
      {week ? (
        <>
          <Metric
            label="Chuyên cần"
            value={percent(stats?.attendanceRate, stats?.attendancePresent, stats?.attendanceTotal)}
          />
          <Metric
            label="Mục tiêu"
            value={percent(stats?.goalsRate, stats?.goalsAchieved, stats?.goalsTotal)}
          />
          <Metric
            label="Sức khỏe"
            value={stats?.healthStatus ? t(stats.healthStatus) : ''}
            mono={false}
          />
        </>
      ) : (
        <>
          <Metric
            label="Hoa hồng"
            value={hasRoses ? `${record.rosesCount}/${maxRoses} ${t('hoa')}` : ''}
          />
          <Notes
            label="Nhận xét của giáo viên"
            value={record?.teacherNotes}
            fallback="Chưa có nhận xét."
          />
        </>
      )}
    </ResultCard>
  );
}

export function SemesterResultCard({ title, code, avatarUrl, record }) {
  const t = useTranslation();
  const domains = Array.isArray(record.domains)
    ? record.domains.map(({ name, rating, score }) => [
        name,
        [rating ? t(rating) : null, Number.isFinite(score) ? `${score}%` : null]
          .filter(Boolean)
          .join(' · '),
      ])
    : [];
  return (
    <ResultCard
      title={title}
      code={code}
      avatarUrl={avatarUrl}
      value={
        Number.isFinite(record.attendance?.rate) ? (
          <Text className="font-mono text-xs font-semibold">{record.attendance.rate}%</Text>
        ) : null
      }>
      {domains
        .filter(([label]) => label)
        .map(([label, value], index) => (
          <Metric key={`${label}:${index}`} label={label} value={value} />
        ))}
      <Notes
        label="Nhận xét của giáo viên"
        value={record.teacherNotes}
        fallback="Chưa có nhận xét."
      />
    </ResultCard>
  );
}
