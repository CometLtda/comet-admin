import { ReactNode, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Copy, ExternalLink, Eye } from "lucide-react";
import { apiService, PageInfo, PixTransactionItem, ShipmentLabelItem } from "@/services/api";
import { CARRIERS, PAYMENT_METHOD, SHIPMENT_STATUS, TRANSACTION_DIRECTION, TRANSACTION_STATUS } from "@/config/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";
import toast from "react-hot-toast";

const PAGE_SIZE = 20;

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

const TRANSACTION_STATUS_VARIANT: Record<number, BadgeVariant> = {
  3: "default", 4: "destructive", 7: "destructive", 8: "destructive", 11: "destructive",
};

const SHIPMENT_STATUS_VARIANT: Record<number, BadgeVariant> = {
  4: "default", 5: "default", 6: "default", 7: "destructive", 9: "default", 10: "destructive", 11: "destructive",
};

const enumLabel = (labels: Record<number, string>, value: number) => labels[value] ?? `Desconhecido (${value})`;

const StatusBadge = ({ labels, variants, value }: { labels: Record<number, string>; variants: Record<number, BadgeVariant>; value: number }) => (
  <Badge variant={variants[value] ?? "secondary"} className="whitespace-nowrap">{enumLabel(labels, value)}</Badge>
);

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="space-y-1">
    <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
    <dd className="text-sm font-medium break-all">{children || "—"}</dd>
  </div>
);

const copy = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copiado!");
  } catch {
    toast.error("Não foi possível copiar");
  }
};

const ExternalButton = ({ href, children }: { href: string; children: ReactNode }) => (
  <Button asChild variant="outline" className="w-full">
    <a href={href} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />{children}</a>
  </Button>
);

const DetailsButton = ({ onClick }: { onClick: () => void }) => (
  <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={onClick}>
    <Eye className="mr-1 h-4 w-4" />Ver detalhes
  </Button>
);

const PixDetails = ({ item }: { item: PixTransactionItem }) => (
  <div className="space-y-4">
    <dl className="space-y-4">
      <Detail label="ID da transação">{item.publicId}</Detail>
      <Detail label="Descrição">{item.description}</Detail>
      <Detail label="Pix copia e cola">{item.pixQRCode}</Detail>
    </dl>
    {item.pixQRCode && (
      <Button variant="outline" className="w-full" onClick={() => copy(item.pixQRCode!)}>
        <Copy className="mr-2 h-4 w-4" />Copiar código Pix
      </Button>
    )}
    {item.paymentLink && <ExternalButton href={item.paymentLink}>Abrir link de pagamento</ExternalButton>}
  </div>
);

const LabelDetails = ({ item }: { item: ShipmentLabelItem }) => (
  <div className="space-y-4">
    <dl className="space-y-4">
      <Detail label="ID do envio">{item.shipmentPublicId}</Detail>
      <Detail label="ID da etiqueta">{item.label?.publicId}</Detail>
      <Detail label="Recibo">{item.label?.receiptId}</Detail>
      <Detail label="Nome do arquivo">{item.label?.fileName}</Detail>
    </dl>
    {item.label?.s3Url
      ? <ExternalButton href={item.label.s3Url}>Abrir etiqueta (PDF)</ExternalButton>
      : <p className="text-sm text-muted-foreground">PDF da etiqueta indisponível.</p>}
  </div>
);

const PixTable = ({ items }: { items: PixTransactionItem[] }) => (
  <PaginatedTable
    items={items}
    rowKey={item => item.publicId}
    emptyMessage="Nenhum Pix encontrado."
    detailsTitle="Detalhes da transação"
    detailsDescription={item => `${formatCurrency(item.amount)} em ${formatDateTime(item.generatedAt)}`}
    renderDetails={item => <PixDetails item={item} />}
    columns={[
      { header: "Data e hora", cell: item => formatDateTime(item.generatedAt) },
      { header: "Tipo", cell: item => enumLabel(TRANSACTION_DIRECTION, item.direction) },
      { header: "Pagamento", cell: item => enumLabel(PAYMENT_METHOD, item.payment) },
      { header: "Status", cell: item => <StatusBadge labels={TRANSACTION_STATUS} variants={TRANSACTION_STATUS_VARIANT} value={item.status} /> },
      { header: "Valor", alignRight: true, cell: item => formatCurrency(item.amount) },
    ]}
  />
);

const LabelsTable = ({ items }: { items: ShipmentLabelItem[] }) => (
  <PaginatedTable
    items={items}
    rowKey={item => item.shipmentPublicId}
    emptyMessage="Nenhuma etiqueta encontrada."
    detailsTitle="Detalhes da etiqueta"
    detailsDescription={item => [enumLabel(CARRIERS, item.carrier), item.trackingCode].filter(Boolean).join(" · ")}
    renderDetails={item => <LabelDetails item={item} />}
    columns={[
      { header: "Data e hora", cell: item => formatDateTime(item.label?.generatedAt) },
      { header: "Transportadora", cell: item => enumLabel(CARRIERS, item.carrier) },
      { header: "Rastreio", cell: item => item.trackingCode || "—" },
      { header: "Status", cell: item => <StatusBadge labels={SHIPMENT_STATUS} variants={SHIPMENT_STATUS_VARIANT} value={item.status} /> },
      { header: "Preço", alignRight: true, cell: item => formatCurrency(item.price) },
    ]}
  />
);

interface Column<T> {
  header: string;
  alignRight?: boolean;
  cell: (item: T) => ReactNode;
}

interface PaginatedTableProps<T> {
  items: T[];
  columns: Column<T>[];
  rowKey: (item: T) => string;
  emptyMessage: string;
  detailsTitle: string;
  detailsDescription: (item: T) => string;
  renderDetails: (item: T) => ReactNode;
}

function PaginatedTable<T>({ items, columns, rowKey, emptyMessage, detailsTitle, detailsDescription, renderDetails }: PaginatedTableProps<T>) {
  const [selected, setSelected] = useState<T | null>(null);

  if (!items.length) return <p className="py-8 text-center text-muted-foreground">{emptyMessage}</p>;

  return (
    <>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map(column => (
                <TableHead key={column.header} className={column.alignRight ? "text-right" : undefined}>{column.header}</TableHead>
              ))}
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map(item => (
              <TableRow key={rowKey(item)}>
                {columns.map(column => (
                  <TableCell key={column.header} className={`whitespace-nowrap ${column.alignRight ? "text-right font-medium" : ""}`}>
                    {column.cell(item)}
                  </TableCell>
                ))}
                <TableCell className="text-right"><DetailsButton onClick={() => setSelected(item)} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={selected !== null} onOpenChange={open => !open && setSelected(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          {selected !== null && (
            <>
              <DialogHeader>
                <DialogTitle>{detailsTitle}</DialogTitle>
                <DialogDescription>{detailsDescription(selected)}</DialogDescription>
              </DialogHeader>
              {renderDetails(selected)}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

const Pager = ({ info, disabled, onPageChange }: { info: PageInfo; disabled: boolean; onPageChange: (page: number) => void }) => {
  if (info.totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">Página {info.page} de {info.totalPages}</span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={disabled || info.page <= 1} onClick={() => onPageChange(info.page - 1)}>
          <ChevronLeft className="mr-1 h-4 w-4" />Anterior
        </Button>
        <Button variant="outline" size="sm" disabled={disabled || info.page >= info.totalPages} onClick={() => onPageChange(info.page + 1)}>
          Próxima<ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export const PixAndLabels = ({ userPublicId }: { userPublicId: string }) => {
  const [pixPage, setPixPage] = useState(1);
  const [labelsPage, setLabelsPage] = useState(1);
  const { data, isLoading, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ["admin-user-pix-and-labels", userPublicId, pixPage, labelsPage],
    queryFn: () => apiService.getUserPixAndLabels(userPublicId, pixPage, labelsPage, PAGE_SIZE),
    placeholderData: previous => previous,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pix e etiquetas</CardTitle>
        <CardDescription>Histórico de Pix e etiquetas deste usuário</CardDescription>
      </CardHeader>
      <CardContent>
        {isError ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <p className="text-destructive">Erro ao carregar Pix e etiquetas</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>Tentar novamente</Button>
          </div>
        ) : isLoading || !data ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : (
          <Tabs defaultValue="pix" className="space-y-4">
            <TabsList>
              <TabsTrigger value="pix">Pix ({data.pix?.totalCount ?? 0})</TabsTrigger>
              <TabsTrigger value="labels">Etiquetas ({data.labels?.totalCount ?? 0})</TabsTrigger>
            </TabsList>
            <TabsContent value="pix" className={`space-y-4 ${isPlaceholderData ? "opacity-60" : ""}`}>
              <PixTable items={data.pix?.transactions ?? []} />
              {data.pix && <Pager info={data.pix} disabled={isPlaceholderData} onPageChange={setPixPage} />}
            </TabsContent>
            <TabsContent value="labels" className={`space-y-4 ${isPlaceholderData ? "opacity-60" : ""}`}>
              <LabelsTable items={data.labels?.labels ?? []} />
              {data.labels && <Pager info={data.labels} disabled={isPlaceholderData} onPageChange={setLabelsPage} />}
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
};
