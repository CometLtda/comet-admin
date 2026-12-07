import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { CreditCard } from "lucide-react";
import { apiService, AdminPaymentItem } from "@/services/api";
import { COMET_GATEWAYS, PAYMENT_METHOD, TRANSACTION_STATUS } from "@/config/constants";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ListError, ListPager, PageSizeSelect } from "@/components/layout/ListPager";

const DASH = <span className="text-muted-foreground">—</span>;

const enumLabel = (labels: Record<number, string>, value: number | null, unknownPrefix = "Desconhecido") =>
  value == null ? null : labels[value] ?? `${unknownPrefix} (${value})`;

// Statuses that mean the money arrived or was lost; everything else (created, waiting, analysing...) is neutral.
const STATUS_VARIANT: Record<number, "default" | "destructive"> = { 3: "default", 4: "destructive", 7: "destructive", 8: "destructive", 11: "destructive" };

const Payments = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { data, isLoading, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ["admin-payments", page, pageSize],
    queryFn: () => apiService.getAdminPayments(page, pageSize),
    placeholderData: previous => previous,
  });

  const openUser = (item: AdminPaymentItem) => navigate(`/usuarios/${item.userPublicId}`);
  const items = data?.payments ?? [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Pagamentos</h1>
            <p className="text-muted-foreground">Últimos pagamentos criados, de qualquer status, do mais recente para o mais antigo</p>
          </div>
          <PageSizeSelect value={pageSize} onChange={value => { setPageSize(value); setPage(1); }} />
        </div>

        {isError ? (
          <ListError message="Erro ao carregar os pagamentos" onRetry={() => refetch()} />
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
                        <TableHead>Criado em</TableHead>
                        <TableHead>Usuário</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Gateway</TableHead>
                        <TableHead>Pagamento</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map(item => {
                        const { transaction } = item;
                        return (
                          <TableRow key={transaction.publicId} className="cursor-pointer" onClick={() => openUser(item)}>
                            <TableCell className="whitespace-nowrap text-muted-foreground">{formatDateTime(transaction.generatedAt)}</TableCell>
                            <TableCell className="font-medium">{item.userName || DASH}</TableCell>
                            <TableCell className="text-muted-foreground">{item.userEmail || DASH}</TableCell>
                            <TableCell className="whitespace-nowrap">{enumLabel(COMET_GATEWAYS, item.gateway, "Gateway") ?? DASH}</TableCell>
                            <TableCell className="whitespace-nowrap">{enumLabel(PAYMENT_METHOD, transaction.payment) ?? DASH}</TableCell>
                            <TableCell>
                              {transaction.status == null ? DASH : <Badge variant={STATUS_VARIANT[transaction.status] ?? "secondary"} className="whitespace-nowrap">{enumLabel(TRANSACTION_STATUS, transaction.status)}</Badge>}
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-right font-medium">{transaction.amount == null ? DASH : formatCurrency(transaction.amount)}</TableCell>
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
          <EmptyState icon={<CreditCard className="h-8 w-8 text-muted-foreground" />} title="Nenhum pagamento encontrado" description="Ainda não há pagamentos registrados." />
        )}
      </div>
    </DashboardLayout>
  );
};

export default Payments;
