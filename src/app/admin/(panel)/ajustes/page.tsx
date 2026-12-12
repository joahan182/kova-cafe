import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { getSettings } from "@/lib/data";
import { saveSettings } from "../../actions";

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default async function SettingsPage() {
  const { role } = await requireAdmin();
  const s = await getSettings();
  const owner = role === "owner";
  return (
    <>
      <PageTitle sub={owner ? "Los cambios se ven en el sitio de inmediato." : "Solo el dueño puede modificar los ajustes."}>Ajustes</PageTitle>
      <form action={saveSettings}>
        <fieldset disabled={!owner} className="grid max-w-5xl gap-4 lg:grid-cols-2">
          <Card className="space-y-3">
            <h2 className="font-display text-2xl">Pedidos en línea</h2>
            <label className="flex items-center gap-2"><input type="checkbox" name="ordering_open" defaultChecked={s.ordering_open} /> Recibir pedidos en línea</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="pickup_enabled" defaultChecked={s.pickup_enabled} /> Recoger en tienda</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="delivery_enabled" defaultChecked={s.delivery_enabled} /> Entrega a domicilio con pago en línea</label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className="label">Costo de envío ($)</span><input name="delivery_fee" type="number" min="0" step="1" defaultValue={s.delivery_fee_cents / 100} className="field" /></label>
              <label className="block"><span className="label">Pedido mínimo ($)</span><input name="delivery_min" type="number" min="0" step="1" defaultValue={s.delivery_min_cents / 100} className="field" /></label>
            </div>
            <label className="block"><span className="label">Nota de entrega a domicilio</span><textarea name="delivery_area_es" rows={2} defaultValue={s.delivery_area_es ?? ""} className="field" /></label>
            <label className="block"><span className="label">Correo para avisos de pedidos</span><input name="notification_email" type="email" defaultValue={s.notification_email ?? ""} className="field" /></label>
          </Card>
          <Card className="space-y-3">
            <h2 className="font-display text-2xl">Negocio</h2>
            <label className="block"><span className="label">Dirección</span><input name="address" defaultValue={s.address ?? ""} className="field" /></label>
            <label className="block"><span className="label">Búsqueda para Google Maps</span><input name="maps_query" defaultValue={s.maps_query ?? ""} className="field" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block"><span className="label">Teléfono</span><input name="phone" defaultValue={s.phone ?? ""} className="field" /></label>
              <label className="block"><span className="label">WhatsApp (con 52)</span><input name="whatsapp" defaultValue={s.whatsapp ?? ""} placeholder="52686…" className="field" /></label>
            </div>
            <label className="block"><span className="label">Instagram</span><input name="instagram_url" type="url" required defaultValue={s.instagram_url} className="field" /></label>
          </Card>
          <Card className="space-y-2">
            <h2 className="font-display text-2xl">Horario</h2>
            {DAYS.map((d, i) => {
              const h = s.hours.find((x) => x.day === i);
              return (
                <div key={d} className="grid grid-cols-[6.5rem_1fr_1fr_auto] items-center gap-2 text-sm">
                  <span>{d}</span>
                  <input type="time" name={`open_${i}`} defaultValue={h?.open ?? ""} className="field !py-2" aria-label={`Abre ${d}`} />
                  <input type="time" name={`close_${i}`} defaultValue={h?.close ?? ""} className="field !py-2" aria-label={`Cierra ${d}`} />
                  <label className="flex items-center gap-1"><input type="checkbox" name={`closed_${i}`} defaultChecked={!h} /> Cerrado</label>
                </div>
              );
            })}
          </Card>
          <Card className="space-y-3">
            <h2 className="font-display text-2xl">Nosotros</h2>
            <label className="block"><span className="label">Historia de KOVA (página Nosotros)</span><textarea name="about_es" rows={9} defaultValue={s.about_es ?? ""} className="field" placeholder="Cuéntanos cómo nació KOVA…" /></label>
          </Card>
          <div className="lg:col-span-2"><button className="btn-ink">Guardar ajustes</button></div>
        </fieldset>
      </form>
    </>
  );
}
