import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Pencil, Trash2, ArrowLeft, Upload, Bed, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

interface Hotel {
  id: string; name: string; city: string; description: string | null; address: string | null;
  price: number; rating: number | null; amenities: string[]; featured: boolean;
}

interface Room {
  id: string; hotel_id: string; name: string; price: number; capacity: number; description: string | null;
}

const emptyHotel = { name: "", city: "", description: "", address: "", price: 0, rating: 0, amenities: "", featured: false };
const emptyRoom = { name: "", price: 0, capacity: 2, description: "" };

const AdminHotels = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<string | null>(null);
  const [hotelForm, setHotelForm] = useState(emptyHotel);
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [editId, setEditId] = useState<string | null>(null);
  const [editRoomId, setEditRoomId] = useState<string | null>(null);
  const [hotelDialogOpen, setHotelDialogOpen] = useState(false);
  const [roomDialogOpen, setRoomDialogOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const loadHotels = async () => {
    const { data } = await supabase.from("hotels").select("*").order("created_at", { ascending: false });
    setHotels((data as Hotel[]) || []);
  };

  const loadRooms = async (hotelId: string) => {
    const { data } = await supabase.from("rooms").select("*").eq("hotel_id", hotelId).order("price");
    setRooms((data as Room[]) || []);
  };

  useEffect(() => { loadHotels(); }, []);
  useEffect(() => { if (selectedHotel) loadRooms(selectedHotel); }, [selectedHotel]);

  const saveHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    const amenitiesArr = hotelForm.amenities.split(",").map(a => a.trim()).filter(Boolean);
    const payload = { name: hotelForm.name, city: hotelForm.city, description: hotelForm.description, address: hotelForm.address, price: hotelForm.price, rating: hotelForm.rating, amenities: amenitiesArr, featured: hotelForm.featured };

    if (editId) {
      const { error } = await supabase.from("hotels").update(payload).eq("id", editId);
      if (error) { toast.error(error.message); return; }
      toast.success("Hotel updated");
    } else {
      const { data, error } = await supabase.from("hotels").insert(payload).select().single();
      if (error) { toast.error(error.message); return; }
      // Upload image if provided
      if (imageFile && data) {
        const ext = imageFile.name.split(".").pop();
        const path = `${data.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("hotel-images").upload(path, imageFile);
        if (!uploadErr) {
          const { data: urlData } = supabase.storage.from("hotel-images").getPublicUrl(path);
          await supabase.from("hotel_images").insert({ hotel_id: data.id, image_url: urlData.publicUrl });
        }
      }
      toast.success("Hotel created");
    }
    setHotelDialogOpen(false);
    setHotelForm(emptyHotel);
    setEditId(null);
    setImageFile(null);
    loadHotels();
  };

  const deleteHotel = async (id: string) => {
    if (!confirm("Delete this hotel?")) return;
    await supabase.from("hotels").delete().eq("id", id);
    toast.success("Hotel deleted");
    loadHotels();
  };

  const editHotel = (h: Hotel) => {
    setEditId(h.id);
    setHotelForm({ name: h.name, city: h.city, description: h.description || "", address: h.address || "", price: h.price, rating: h.rating || 0, amenities: h.amenities.join(", "), featured: h.featured });
    setHotelDialogOpen(true);
  };

  const saveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHotel) return;
    const payload = { hotel_id: selectedHotel, name: roomForm.name, price: roomForm.price, capacity: roomForm.capacity, description: roomForm.description };

    if (editRoomId) {
      const { error } = await supabase.from("rooms").update(payload).eq("id", editRoomId);
      if (error) { toast.error(error.message); return; }
      toast.success("Room updated");
    } else {
      const { error } = await supabase.from("rooms").insert(payload);
      if (error) { toast.error(error.message); return; }
      toast.success("Room added");
    }
    setRoomDialogOpen(false);
    setRoomForm(emptyRoom);
    setEditRoomId(null);
    loadRooms(selectedHotel);
  };

  const deleteRoom = async (id: string) => {
    if (!confirm("Delete this room?")) return;
    await supabase.from("rooms").delete().eq("id", id);
    toast.success("Room deleted");
    if (selectedHotel) loadRooms(selectedHotel);
  };

  const uploadImage = async (hotelId: string, file: File) => {
    const ext = file.name.split(".").pop();
    const path = `${hotelId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("hotel-images").upload(path, file);
    if (error) { toast.error(error.message); return; }
    const { data: urlData } = supabase.storage.from("hotel-images").getPublicUrl(path);
    await supabase.from("hotel_images").insert({ hotel_id: hotelId, image_url: urlData.publicUrl });
    toast.success("Image uploaded");
  };

  if (selectedHotel) {
    const hotel = hotels.find(h => h.id === selectedHotel);
    return (
      <div className="min-h-screen bg-muted/30">
        <header className="bg-card border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 h-16 flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setSelectedHotel(null)}><ArrowLeft className="h-4 w-4 mr-1" /> Back</Button>
            <h1 className="font-bold">{hotel?.name} — Rooms & Images</h1>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8 space-y-8">
          {/* Image upload */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2"><ImageIcon className="h-5 w-5" /> Images</CardTitle>
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) uploadImage(selectedHotel, e.target.files[0]); }} />
                <Button size="sm" variant="outline" className="gap-1" asChild><span><Upload className="h-4 w-4" /> Upload</span></Button>
              </label>
            </CardHeader>
            <CardContent>
              <HotelImageGallery hotelId={selectedHotel} />
            </CardContent>
          </Card>

          {/* Rooms */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2"><Bed className="h-5 w-5" /> Rooms</CardTitle>
              <Dialog open={roomDialogOpen} onOpenChange={setRoomDialogOpen}>
                <DialogTrigger asChild><Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> Add Room</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>{editRoomId ? "Edit" : "Add"} Room</DialogTitle></DialogHeader>
                  <form onSubmit={saveRoom} className="space-y-4">
                    <div><Label>Name</Label><Input required value={roomForm.name} onChange={e => setRoomForm({ ...roomForm, name: e.target.value })} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Price (₹/night)</Label><Input type="number" required value={roomForm.price} onChange={e => setRoomForm({ ...roomForm, price: Number(e.target.value) })} /></div>
                      <div><Label>Capacity</Label><Input type="number" required value={roomForm.capacity} onChange={e => setRoomForm({ ...roomForm, capacity: Number(e.target.value) })} /></div>
                    </div>
                    <div><Label>Description</Label><Textarea value={roomForm.description} onChange={e => setRoomForm({ ...roomForm, description: e.target.value })} /></div>
                    <Button type="submit" className="w-full">Save Room</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Price</TableHead><TableHead>Capacity</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {rooms.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell>₹{r.price.toLocaleString()}</TableCell>
                      <TableCell>{r.capacity}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => { setEditRoomId(r.id); setRoomForm({ name: r.name, price: r.price, capacity: r.capacity, description: r.description || "" }); setRoomDialogOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => deleteRoom(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {rooms.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No rooms yet</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild><Link to="/admin"><ArrowLeft className="h-4 w-4 mr-1" /> Dashboard</Link></Button>
            <h1 className="font-bold">Manage Hotels</h1>
          </div>
          <Dialog open={hotelDialogOpen} onOpenChange={(o) => { setHotelDialogOpen(o); if (!o) { setEditId(null); setHotelForm(emptyHotel); } }}>
            <DialogTrigger asChild><Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> Add Hotel</Button></DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Hotel</DialogTitle></DialogHeader>
              <form onSubmit={saveHotel} className="space-y-4">
                <div><Label>Name</Label><Input required value={hotelForm.name} onChange={e => setHotelForm({ ...hotelForm, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>City</Label><Input required value={hotelForm.city} onChange={e => setHotelForm({ ...hotelForm, city: e.target.value })} /></div>
                  <div><Label>Price (₹/night)</Label><Input type="number" required value={hotelForm.price} onChange={e => setHotelForm({ ...hotelForm, price: Number(e.target.value) })} /></div>
                </div>
                <div><Label>Address</Label><Input value={hotelForm.address} onChange={e => setHotelForm({ ...hotelForm, address: e.target.value })} /></div>
                <div><Label>Description</Label><Textarea value={hotelForm.description} onChange={e => setHotelForm({ ...hotelForm, description: e.target.value })} /></div>
                <div><Label>Rating (0-5)</Label><Input type="number" step="0.1" min={0} max={5} value={hotelForm.rating} onChange={e => setHotelForm({ ...hotelForm, rating: Number(e.target.value) })} /></div>
                <div><Label>Amenities (comma-separated)</Label><Input value={hotelForm.amenities} onChange={e => setHotelForm({ ...hotelForm, amenities: e.target.value })} placeholder="WiFi, Pool, Spa" /></div>
                <div className="flex items-center gap-2">
                  <Switch checked={hotelForm.featured} onCheckedChange={v => setHotelForm({ ...hotelForm, featured: v })} />
                  <Label>Featured</Label>
                </div>
                {!editId && (
                  <div>
                    <Label>Cover Image</Label>
                    <Input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} />
                  </div>
                )}
                <Button type="submit" className="w-full">Save Hotel</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead><TableHead>City</TableHead><TableHead>Price</TableHead><TableHead>Rating</TableHead><TableHead>Featured</TableHead><TableHead className="w-36">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {hotels.map(h => (
              <TableRow key={h.id}>
                <TableCell className="font-medium">{h.name}</TableCell>
                <TableCell>{h.city}</TableCell>
                <TableCell>₹{h.price.toLocaleString()}</TableCell>
                <TableCell>{h.rating}</TableCell>
                <TableCell>{h.featured ? "Yes" : "No"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setSelectedHotel(h.id)} title="Manage rooms & images"><Bed className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => editHotel(h)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteHotel(h.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {hotels.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No hotels yet. Add your first hotel!</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

// Sub-component for hotel image gallery
const HotelImageGallery = ({ hotelId }: { hotelId: string }) => {
  const [images, setImages] = useState<{ id: string; image_url: string }[]>([]);

  useEffect(() => {
    supabase.from("hotel_images").select("*").eq("hotel_id", hotelId).order("sort_order").then(({ data }) => {
      setImages(data || []);
    });
  }, [hotelId]);

  const deleteImage = async (id: string) => {
    await supabase.from("hotel_images").delete().eq("id", id);
    setImages(prev => prev.filter(i => i.id !== id));
    toast.success("Image removed");
  };

  if (images.length === 0) return <p className="text-muted-foreground text-sm">No images uploaded yet</p>;

  return (
    <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
      {images.map(img => (
        <div key={img.id} className="relative group aspect-[4/3] rounded-lg overflow-hidden">
          <img src={img.image_url} alt="" className="w-full h-full object-cover" />
          <button onClick={() => deleteImage(img.id)} className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default AdminHotels;
