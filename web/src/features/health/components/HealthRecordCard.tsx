import {
  Bell,
  CalendarCheck,
  Paperclip,
  Pencil,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import type { HealthRecord } from '@/types/api';
import { Badge } from '@/components/ui';
import {
  formatDateOnly,
  formatDaysUntil,
  getDaysUntil,
} from '@/utils/formatters';
import {
  HEALTH_RECORD_TYPE_ICONS,
  HEALTH_RECORD_TYPE_LABELS,
  VISIT_REASON_LABELS,
} from '../constants/healthRecord.constants';

const UPCOMING_DAYS = 7;

const TYPE_BADGE_VARIANTS = {
  VACCINE: 'primary',
  DEWORMING: 'default',
  VET_VISIT: 'outline',
} as const;

interface HealthRecordCardProps {
  record: HealthRecord;
  onEdit: (record: HealthRecord) => void;
  onDelete: (record: HealthRecord) => void;
  onOpenAttachment: (record: HealthRecord) => void;
}

interface CardActionProps {
  label: string;
  icon: LucideIcon;
  className: string;
  onClick: () => void;
}

function CardAction({ label, icon: Icon, className, onClick }: CardActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

function NextDueDate({ date }: { date: string }) {
  const days = getDaysUntil(date);
  const isSoon = days >= 0 && days <= UPCOMING_DAYS;
  const variant = days < 0 ? 'danger' : isSoon ? 'alert' : 'default';

  return (
    <span
      className={`flex flex-wrap items-center gap-1.5 ${
        isSoon ? 'font-medium text-alert-foreground' : 'text-muted-foreground'
      }`}
    >
      <Bell className="size-4 shrink-0" aria-hidden="true" />
      Próxima: {formatDateOnly(date)}
      <Badge variant={variant}>{formatDaysUntil(days)}</Badge>
    </span>
  );
}

export function HealthRecordCard({
  record,
  onEdit,
  onDelete,
  onOpenAttachment,
}: HealthRecordCardProps) {
  const TypeIcon = HEALTH_RECORD_TYPE_ICONS[record.type];

  return (
    <li
      data-testid="health-record-card"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant={TYPE_BADGE_VARIANTS[record.type]} className="gap-1">
              <TypeIcon className="size-3" aria-hidden="true" />
              {HEALTH_RECORD_TYPE_LABELS[record.type]}
            </Badge>
            {record.visitReason && VISIT_REASON_LABELS[record.visitReason]}
          </div>
          <h3 className="mt-1.5 font-semibold wrap-anywhere">{record.title}</h3>
        </div>

        <div className="flex shrink-0">
          <CardAction
            label={`Editar ${record.title}`}
            icon={Pencil}
            className="hover:bg-muted hover:text-foreground"
            onClick={() => onEdit(record)}
          />
          <CardAction
            label={`Eliminar ${record.title}`}
            icon={Trash2}
            className="hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete(record)}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <CalendarCheck className="size-4 shrink-0" aria-hidden="true" />
          {record.type === 'VET_VISIT' ? 'Realizada:' : 'Aplicación:'}
          <span className="text-foreground">
            {formatDateOnly(record.appliedDate)}
          </span>
        </span>
        {record.nextDueDate && <NextDueDate date={record.nextDueDate} />}
      </div>

      {(record.dosage || record.notes) && (
        <div className="flex flex-col gap-1 rounded-xl bg-muted px-3 py-2.5 text-sm wrap-anywhere">
          {record.dosage && (
            <p>
              <span className="font-medium">Dosis:</span> {record.dosage}
            </p>
          )}
          {record.notes && (
            <p className="whitespace-pre-line text-muted-foreground">
              {record.notes}
            </p>
          )}
        </div>
      )}

      {record.attachmentUrl && (
        <button
          type="button"
          onClick={() => onOpenAttachment(record)}
          className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Paperclip className="size-4" aria-hidden="true" />
          Ver archivo adjunto
        </button>
      )}
    </li>
  );
}
