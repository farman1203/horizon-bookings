import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const emptyTour = { name: "", destination: "", duration: "", price: 0, description: "", highlights: "", image_url: "" };

const AdminTours = () => {
  const [tours, setTours] = useState<any[]>([]);
  const [form, setForm] = useState(emptyTour);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const load = async () => {
    const { data } = await supabase.from("tour_packages").select("*").order("created_at", { ascending: false });
    setTours(data || []);
  };

  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const highlights = form.highlights.split(",").map(h => h.trim()).filter(Boolean);
    let image_url = form.image_url;

    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const path = `tours/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("tour-images").upload(path, imageFile);
      if (!error) {
        const { data } = supabase.storage.from("tour-images").getPublicUrl(path);
        image_url = data.publicUrl;
      }
    }

    const payload = { name: form.name, destination: form.destination, duration: form.duration, price: form.price, description: form.description, highlights, image_url };

    if (editId) {
      const { error } = await supabase.from("tour_packages").update(payload).eq("id", editId);
      if (error) { toast.error(error.message); return; }
      toast.success("Tour updated");
    } else {
      const { error } = await supabase.from("tour_packages").insert(payload);
      if (error) { toast.error(error.message); return; }
      toast.success("Tour created");
    }
    setOpen(false); setForm(emptyTour); setEditId(null); setImageFile(null); load();
  };

  const deleteTour = async (id: string) => {
    if (!confirm("Delete this tour?")) return;
    await supabase.from("tour_packages").delete().eq("id", id);
    toast.success("Tour deleted"); load();
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild><Link to="/admin"><ArrowLeft className="h-4 w-4 mr-1" /> Dashboard</Link></Button>
            <h1 className="font-bold">Tour Packages</h1>
          </div>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setEditId(null); setForm(emptyTour); } }}>
            <DialogTrigger asChild><Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> Add Tour</Button></DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Tour Package</DialogTitle></DialogHeader>
              <form onSubmit={save} className="space-y-4">
                <div><Label>Name</Label><Input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Destination</Label><Input required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} /></div>
                  <div><Label>Duration</Label><Input required value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="3 Days / 2 Nights" /></div>
                </div>
                <div><Label>Price (₹/person)</Label><Input type="number" required value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
                <div><Label>Highlights (comma-separated)</Label><Input value={form.highlights} onChange={e => setForm({ ...form, highlights: e.target.value })} placeholder="Trekking, Camping, Sightseeing" /></div>
                <div><Label>Image</Label><Input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} /></div>
                <Button type="submit" className="w-full">Save Tour</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8">
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Destination</TableHead><TableHead>Duration</TableHead><TableHead>Price</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {tours.map(t => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.name}</TableCell>
                <TableCell>{t.destination}</TableCell>
                <TableCell>{t.duration}</TableCell>
                <TableCell>₹{t.price.toLocaleString()}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => { setEditId(t.id); setForm({ name: t.name, destination: t.destination, duration: t.duration, price: t.price, description: t.description || "", highlights: (t.highlights || []).join(", "), image_url: t.image_url || "" }); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteTour(t.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {tours.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No tour packages yet</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default AdminTours;
