type ReportDocumentHeaderProps = {
  title: string;
  subtitle: string;
  accountName: string;
  period: string;
  generatedAt: string;
};

export function ReportDocumentHeader({
  title,
  subtitle,
  accountName,
  period,
  generatedAt,
}: ReportDocumentHeaderProps) {
  return (
    <div className="border-b pb-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            CoinKeeper Financial Report
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <div className="rounded-lg border bg-card px-4 py-3 text-sm md:text-right">
          <p>
            <span className="text-muted-foreground">Account: </span>
            <span className="font-medium">{accountName}</span>
          </p>
          <p className="mt-1">
            <span className="text-muted-foreground">Period: </span>
            <span className="font-medium">{period}</span>
          </p>
          <p className="mt-1">
            <span className="text-muted-foreground">Generated: </span>
            <span className="font-medium">{generatedAt}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
