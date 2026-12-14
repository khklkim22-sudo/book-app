"use client";

import { useState } from "react";
import { toast } from "sonner";

import { BottomSheet } from "@/components/bottom-sheet";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { callAction } from "@/lib/call-action";

import { saveGoals } from "./actions";
import { checkGoals, type GoalErrors } from "./goal-check";

// "목표 정하기" 버튼 + 바텀 시트(월 기록일 목표, 연간 완독 목표) (PRD F7, UI.md 7장)
// 비우고 저장하면 목표 없음. 저장하면 시트 닫힘 + 토스트 "목표를 저장했어요"
// buttonVariant: 카드 오른쪽 위는 텍스트 버튼, 목표가 하나도 없을 때 안내 아래는 주 버튼
export function GoalSheet({
  monthlyRecordGoal,
  yearlyFinishGoal,
  buttonVariant,
}: {
  monthlyRecordGoal: number | null;
  yearlyFinishGoal: number | null;
  buttonVariant: "text" | "primary";
}) {
  const [open, setOpen] = useState(false);
  const [monthly, setMonthly] = useState("");
  const [yearly, setYearly] = useState("");
  const [errors, setErrors] = useState<GoalErrors>({});
  const [saving, setSaving] = useState(false);

  // 시트를 열 때마다 지금 저장된 목표로 채운다(없으면 빈칸)
  function changeOpen(next: boolean) {
    if (saving) return; // 저장하는 동안에는 닫히지 않게
    if (next) {
      setMonthly(monthlyRecordGoal ? String(monthlyRecordGoal) : "");
      setYearly(yearlyFinishGoal ? String(yearlyFinishGoal) : "");
      setErrors({});
    }
    setOpen(next);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const check = checkGoals(monthly, yearly);
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    const result = await callAction(saveGoals(monthly, yearly));
    setSaving(false);

    if ("error" in result) {
      if (result.fieldErrors) setErrors(result.fieldErrors);
      else toast.error(result.error);
      return;
    }
    toast.success("목표를 저장했어요");
    setOpen(false);
  }

  const trigger =
    buttonVariant === "text" ? (
      <Button variant="text" size="text" className="-my-2.5 -mr-2 text-sub text-text-sub">
        목표 정하기
      </Button>
    ) : (
      <Button variant="primary">목표 정하기</Button>
    );

  return (
    <BottomSheet open={open} onOpenChange={changeOpen} title="목표 정하기" trigger={trigger}>
      <form onSubmit={save} noValidate className="flex flex-col gap-4">
        <TextField
          label="월 기록일 목표 (일)"
          inputMode="numeric"
          enterKeyHint="next"
          placeholder="비우면 목표 없음 · 예: 20"
          value={monthly}
          onChange={(e) => setMonthly(e.target.value)}
          error={errors.monthly}
        />
        <TextField
          label="연간 완독 목표 (권)"
          inputMode="numeric"
          enterKeyHint="done"
          placeholder="비우면 목표 없음 · 예: 30"
          value={yearly}
          onChange={(e) => setYearly(e.target.value)}
          error={errors.yearly}
        />
        <Button type="submit" variant="primary" loading={saving}>
          저장
        </Button>
      </form>
    </BottomSheet>
  );
}
