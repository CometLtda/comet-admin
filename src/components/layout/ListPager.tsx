import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export const PageSizeSelect = ({ value, onChange }: { value: number; onChange: (value: number) => void }) => (
  <Select value={String(value)} onValueChange={next => onChange(Number(next))}>
    <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
    <SelectContent>
      {PAGE_SIZE_OPTIONS.map(option => <SelectItem key={option} value={String(option)}>{option} por página</SelectItem>)}
    </SelectContent>
  </Select>
);

interface ListPagerProps {
  page: number;
  totalPages: number;
  totalCount: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

export const ListPager = ({ page, totalPages, totalCount, disabled, onPageChange }: ListPagerProps) => (
  <div className="flex items-center justify-between">
    <span className="text-sm text-muted-foreground">Página {page} de {Math.max(totalPages, 1)} · {totalCount} no total</span>
    <div className="flex gap-2">
      <Button variant="outline" size="sm" disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft className="mr-1 h-4 w-4" />Anterior
      </Button>
      <Button variant="outline" size="sm" disabled={disabled || page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Próxima<ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  </div>
);

export const ListError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="flex flex-col items-center gap-3 py-8">
    <p className="text-destructive">{message}</p>
    <Button variant="outline" size="sm" onClick={onRetry}>Tentar novamente</Button>
  </div>
);
