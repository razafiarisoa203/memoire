import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { adminApi, normalizeObject } from "../api/adminApi";
import { ErrorNotice, FieldError, LoadingState, PageHeader, Panel } from "../components/AdminUI";

const weights = ["condition", "urgency", "population", "delay", "impact"];
const settingsSchema = z.object({
  alertThresholds: z.object({
    delayDays: z.coerce.number().min(0, "Valeur minimale : 0."),
    budgetOverrunPercent: z.coerce.number().min(0).max(100),
    criticalCondition: z.coerce.number().min(0).max(100),
  }),
  priorityWeights: z.object({
    condition: z.coerce.number().min(0).max(100),
    urgency: z.coerce.number().min(0).max(100),
    population: z.coerce.number().min(0).max(100),
    delay: z.coerce.number().min(0).max(100),
    impact: z.coerce.number().min(0).max(100),
  }),
  notifications: z.object({ application: z.boolean(), email: z.boolean() }),
}).superRefine((values, context) => {
  const total = Object.values(values.priorityWeights).reduce((sum, value) => sum + value, 0);
  if (total !== 100) {
    context.addIssue({
      code: "custom",
      path: ["priorityWeights"],
      message: `La somme des pondérations doit être de 100 % (actuellement ${total} %).`,
    });
  }
});

const DEFAULT_VALUES = {
  alertThresholds: { delayDays: 30, budgetOverrunPercent: 10, criticalCondition: 30 },
  priorityWeights: { condition: 25, urgency: 25, population: 20, delay: 15, impact: 15 },
  notifications: { application: true, email: false },
};

const SettingsPage = () => {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["admin", "settings"], queryFn: adminApi.getSettings });
  const [notice, setNotice] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(settingsSchema), defaultValues: DEFAULT_VALUES });

  useEffect(() => {
    if (query.data) {
      const data = normalizeObject(query.data);
      reset({
        ...DEFAULT_VALUES,
        ...data,
        alertThresholds: { ...DEFAULT_VALUES.alertThresholds, ...data.alertThresholds },
        priorityWeights: { ...DEFAULT_VALUES.priorityWeights, ...data.priorityWeights },
        notifications: { ...DEFAULT_VALUES.notifications, ...data.notifications },
      });
    }
  }, [query.data, reset]);

  const mutation = useMutation({
    mutationFn: adminApi.updateSettings,
    onSuccess: async () => {
      setNotice("Les paramètres ont été enregistrés.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
    },
  });

  const thresholdFields = [
    ["delayDays", "Retard (jours)", 3650],
    ["budgetOverrunPercent", "Dépassement budgétaire (%)", 100],
    ["criticalCondition", "État critique (score maximal)", 100],
  ];
  const weightLabels = {
    condition: "État de l’infrastructure",
    urgency: "Urgence",
    population: "Population concernée",
    delay: "Retard",
    impact: "Impact",
  };

  return (
    <>
      <PageHeader title="Paramètres" description="Définissez les seuils d’alerte, les scores de priorité et les notifications." />
      {notice && <p role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {query.isError && <ErrorNotice error={query.error} onRetry={() => query.refetch()} />}
      {mutation.isError && <ErrorNotice error={mutation.error} />}
      {query.isPending ? <LoadingState label="Chargement des paramètres…" /> : (
        <form className="space-y-6" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          <Panel title="Seuils d’alerte" description="Les dépassements de seuil déclenchent des alertes dans le tableau de bord.">
            <div className="grid gap-4 md:grid-cols-3">
              {thresholdFields.map(([key, label, max]) => (
                <div key={key}>
                  <label htmlFor={`threshold-${key}`} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
                  <input id={`threshold-${key}`} type="number" min="0" max={max} step="1" {...register(`alertThresholds.${key}`, { valueAsNumber: true })} className="admin-field" />
                  <FieldError>{errors.alertThresholds?.[key]?.message}</FieldError>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Pondérations du score de priorité" description="La somme des valeurs doit être exactement égale à 100 %.">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {weights.map((key) => (
                <div key={key}>
                  <label htmlFor={`weight-${key}`} className="mb-1 block text-sm font-medium text-slate-700">{weightLabels[key]} (%)</label>
                  <input id={`weight-${key}`} type="number" min="0" max="100" step="1" {...register(`priorityWeights.${key}`, { valueAsNumber: true })} className="admin-field" />
                </div>
              ))}
            </div>
            <FieldError>{errors.priorityWeights?.message}</FieldError>
          </Panel>

          <Panel title="Notifications" description="Choisissez les canaux utilisés pour les alertes et événements.">
            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" {...register("notifications.application")} className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600" />
                Notifications dans l’application
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" {...register("notifications.email")} className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600" />
                Notifications par courriel
              </label>
            </div>
          </Panel>

          <div className="flex justify-end">
            <button type="submit" disabled={mutation.isPending || query.isError} className="admin-button-primary">
              <Save className="h-4 w-4" aria-hidden="true" />
              {mutation.isPending ? "Enregistrement…" : "Enregistrer les paramètres"}
            </button>
          </div>
        </form>
      )}
    </>
  );
};

export default SettingsPage;
