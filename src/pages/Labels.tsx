import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { ExternalLink, Tag } from "lucide-react";
import { apiService, AdminLabelItem } from "@/services/api";
import { CARRIERS, SHIPMENT_STATUS } from "@/config/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ListError, ListPager, PageSizeSelect } from "@/components/layout/ListPager";

const DASH = <span className="text-muted-foreground">—</span>;

const enumLabel = (labels: Record<number, string>, value: number | null) =>
  value == null ? null : labels[value] ?? `Desconhecido (${value})`;

const STATUS_VARIANT: Record<number, "default" | "destructive"> = { 4: "default", 5: "default", 6: "default", 9: "default", 7: "destructive", 10: "destructive", 11: "destructive" };

// Only http(s) links are offered, in case the API ever returns something else.
const safeUrl = (value: string | null | undefined) => (value && /^https?:\/\//i.test(value) ? value : null);

const Labels = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { data, isLoading, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ["admin-labels", page, pageSize],
    queryFn: () => apiService.getAdminLabels(page, pageSize),
    placeholderData: previous => previous,
  });

  const openUser = (item: AdminLabelItem) => navigate(`/usuarios/${item.userPublicId}`);
  const items = data?.labels ?? [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Etiquetas</h1>
            <p className="text-muted-foreground">Últimas etiquetas geradas na plataforma</p>
          </div>
          <PageSizeSelect value={pageSize} onChange={value => { setPageSize(value); setPage(1); }} />
        </div>

        {isError ? (
          <ListError message="Erro ao carregar as etiquetas" onRetry={() => refetch()} />
        ) : isLoading || !data ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : items.length ? (
          <>
            <Card>
              <CardContent className={`pt-6 ${isPlaceholderData ? "opacity-60" : ""}`}>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Gerada em</TableHead>
                        <TableHead>Usuário</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Transportadora</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Rastreio</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                        <TableHead className="text-right">Etiqueta</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map(item => {
                        const url = safeUrl(item.label?.s3Url);
                        return (
                          <TableRow key={item.shipmentPublicId} className="cursor-pointer" onClick={() => openUser(item)}>
                            <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(item.label?.generatedAt)}</TableCell>
                            <TableCell className="font-medium">{item.userName || DASH}</TableCell>
                            <TableCell className="text-muted-foreground">{item.userEmail || DASH}</TableCell>
                            <TableCell className="whitespace-nowrap">{enumLabel(CARRIERS, item.carrier) ?? DASH}</TableCell>
                            <TableCell>
                              {item.status == null ? DASH : <Badge variant={STATUS_VARIANT[item.status] ?? "secondary"} className="whitespace-nowrap">{enumLabel(SHIPMENT_STATUS, item.status)}</Badge>}
                            </TableCell>
                            <TableCell className="whitespace-nowrap">{item.trackingCode || DASH}</TableCell>
                            <TableCell className="whitespace-nowrap text-right font-medium">{item.price == null ? DASH : formatCurrency(item.price)}</TableCell>
                            <TableCell className="text-right">
                              {url ? (
                                <Button asChild size="sm" variant="outline" onClick={event => event.stopPropagation()}>
                                  <a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-1 h-4 w-4" />Abrir</a>
                                </Button>
                              ) : DASH}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
            <ListPager page={data.page} totalPages={data.totalPages} totalCount={data.totalCount} disabled={isPlaceholderData} onPageChange={setPage} />
          </>
        ) : (
          <EmptyState icon={<Tag className="h-8 w-8 text-muted-foreground" />} title="Nenhuma etiqueta encontrada" description="Ainda não há etiquetas geradas." />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Labels;
