"use client";

import { Pagination } from "@chumlab/ui/pagination";

export default function PaginationExample() {
  return (
    <Pagination value={3} totalPages={10} onValueChange={() => {}} disabled />
  );
}
