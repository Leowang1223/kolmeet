"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { CATEGORIES, PLATFORMS, COLLABORATION_TYPES } from "@/lib/constants";

export function CollaborationFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentType = searchParams.get("type") || "";
  const currentPlatform = searchParams.get("platform") || "";

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearAll = () => {
    router.push("?");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">篩選</h3>
        <Button variant="ghost" size="sm" onClick={clearAll}>
          清除
        </Button>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted-foreground">分類</h4>
        {CATEGORIES.map((cat) => (
          <div key={cat} className="flex items-center gap-2">
            <Checkbox
              id={`cat-${cat}`}
              checked={currentCategory === cat}
              onCheckedChange={(checked) => updateFilter("category", checked ? cat : "")}
            />
            <Label htmlFor={`cat-${cat}`} className="text-sm font-normal cursor-pointer">
              {cat}
            </Label>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted-foreground">合作類型</h4>
        {Object.entries(COLLABORATION_TYPES).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2">
            <Checkbox
              id={`type-${key}`}
              checked={currentType === key}
              onCheckedChange={(checked) => updateFilter("type", checked ? key : "")}
            />
            <Label htmlFor={`type-${key}`} className="text-sm font-normal cursor-pointer">
              {label}
            </Label>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted-foreground">平台</h4>
        {PLATFORMS.map((p) => (
          <div key={p} className="flex items-center gap-2">
            <Checkbox
              id={`plat-${p}`}
              checked={currentPlatform === p}
              onCheckedChange={(checked) => updateFilter("platform", checked ? p : "")}
            />
            <Label htmlFor={`plat-${p}`} className="text-sm font-normal cursor-pointer">
              {p}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}
