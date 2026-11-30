"use client";

import type { OpenWorkFrontmatter } from "@studio/contracts";
import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    type SortingState,
    useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/primitives";

const columnHelper = createColumnHelper<OpenWorkFrontmatter>();

const OPEN_WORKS_COLUMNS = [
    columnHelper.accessor("name", {
        header: "Project",
        cell: (info) => (
            <Link
                href={`/open-works/${info.row.original.slug}`}
                className="font-mono text-sm font-medium text-ink hover:text-accent hover:underline"
            >
                {info.getValue()}
            </Link>
        ),
    }),
    columnHelper.accessor("kind", {
        header: "Kind",
        cell: (info) => <Badge tone="neutral">{info.getValue()}</Badge>,
    }),
    columnHelper.accessor("languages", {
        header: "Languages / Formats",
        enableSorting: false,
        cell: (info) => (
            <span className="font-mono text-xs text-ink-secondary">{info.getValue().join(", ")}</span>
        ),
    }),
    columnHelper.accessor("license", {
        header: "License",
        cell: (info) => <Badge tone="accent">{info.getValue()}</Badge>,
    }),
    columnHelper.accessor("repositoryUrl", {
        header: "Source",
        enableSorting: false,
        cell: (info) => (
            <a
                href={info.getValue()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
            >
                GitHub
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
        ),
    }),
];

export function OpenWorksCatalog({ items }: { items: OpenWorkFrontmatter[] }) {
    const [kindFilter, setKindFilter] = useState<string>("all");
    const [sorting, setSorting] = useState<SortingState>([{ id: "name", desc: false }]);

    const kinds = useMemo(
        () => ["all", ...Array.from(new Set(items.map((item) => item.kind))).sort()],
        [items],
    );

    const filtered = useMemo(
        () => (kindFilter === "all" ? items : items.filter((item) => item.kind === kindFilter)),
        [items, kindFilter],
    );

    const table = useReactTable({
        data: filtered,
        columns: OPEN_WORKS_COLUMNS,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    return (
        <div className="space-y-6">
            <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter open works by kind"
            >
                {kinds.map((kind) => (
                    <button
                        key={kind}
                        type="button"
                        onClick={() => setKindFilter(kind)}
                        aria-pressed={kindFilter === kind}
                        className={`inline-flex min-h-[40px] items-center rounded-[var(--radius-sm)] border px-3 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer sm:min-h-0 sm:px-2.5 sm:py-1 ${
                            kindFilter === kind
                                ? "border-accent bg-accent-soft text-accent"
                                : "border-border bg-surface text-ink-muted hover:text-ink"
                        }`}
                    >
                        {kind}
                    </button>
                ))}
            </div>

            {/* Mobile-first stacked editorial index (zero horizontal table scroll) */}
            <div className="divide-y divide-border border-y border-border md:hidden">
                {table.getRowModel().rows.map((row) => {
                    const item = row.original;
                    return (
                        <article key={item.slug} className="space-y-2.5 py-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Link
                                    href={`/open-works/${item.slug}`}
                                    className="font-mono text-base font-medium text-ink hover:text-accent hover:underline"
                                >
                                    {item.name}
                                </Link>
                                <div className="flex items-center gap-1.5">
                                    <Badge tone="neutral">{item.kind}</Badge>
                                    <Badge tone="accent">{item.license}</Badge>
                                </div>
                            </div>
                            <p className="text-sm leading-relaxed text-ink-secondary">{item.summary}</p>
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                <span className="font-mono text-xs text-ink-muted">
                                    {item.languages.join(", ")}
                                </span>
                                <a
                                    href={item.repositoryUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-medium text-accent hover:underline"
                                >
                                    GitHub
                                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* Desktop sortable TanStack Table */}
            <div className="hidden overflow-x-auto rounded-[var(--radius-md)] border border-border bg-surface md:block">
                <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-border bg-bg/70 font-mono text-[0.7rem] uppercase tracking-wider text-ink-muted">
                        {table.getHeaderGroups().map((group) => (
                            <tr key={group.id}>
                                {group.headers.map((header) => (
                                    <th key={header.id} className="px-4 py-3 font-medium">
                                        {header.column.getCanSort() ? (
                                            <button
                                                type="button"
                                                onClick={header.column.getToggleSortingHandler()}
                                                className="inline-flex items-center gap-1.5 hover:text-ink cursor-pointer"
                                            >
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext(),
                                                )}
                                                <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                                            </button>
                                        ) : (
                                            flexRender(header.column.columnDef.header, header.getContext())
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody className="divide-y divide-border">
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id} className="hover:bg-surface-subtle/40">
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id} className="px-4 py-3.5 align-middle">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
