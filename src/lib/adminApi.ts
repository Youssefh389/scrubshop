import { supabase } from "./supabase";
import type {
  Product,
  Order,
  OrderItem,
  SupportConversation,
  SupportMessage,
  SocialLink,
} from "./types";

// ---------- Product images ----------

export async function uploadProductImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
  if (error) throw error;
  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}

// ---------- Products ----------

export async function adminFetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(
      "*, category:categories(*), colors:product_colors(*), sizes:product_sizes(*)",
    )
    .order("sort_order");
  if (error) throw error;
  return (data || []) as Product[];
}

export async function createProduct(p: {
  name_ar: string;
  slug: string;
  price: number;
  compare_at_price?: number | null;
  image_url: string;
  gallery_urls?: string[];
  gender?: string;
  in_stock?: boolean;
  description_ar?: string;
}): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .insert({
      name_ar: p.name_ar,
      slug: p.slug,
      price: p.price,
      compare_at_price: p.compare_at_price ?? null,
      image_url: p.image_url,
      gallery_urls: p.gallery_urls || [p.image_url],
      gender: p.gender || "unisex",
      in_stock: p.in_stock ?? true,
      description_ar: p.description_ar || "",
    })
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function updateProduct(
  id: string,
  patch: Partial<{
    name_ar: string;
    price: number;
    compare_at_price: number | null;
    image_url: string;
    gallery_urls: string[];
    in_stock: boolean;
    description_ar: string;
  }>,
): Promise<void> {
  const { error } = await supabase.from("products").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

// ---------- Orders ----------

export async function adminFetchOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as Order[];
}

export async function adminFetchOrderItems(
  orderId: string,
): Promise<OrderItem[]> {
  const { data, error } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", orderId);
  if (error) throw error;
  return (data || []) as OrderItem[];
}

export async function updateOrderStatus(
  orderId: string,
  status: Order["status"],
): Promise<void> {
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);
  if (error) throw error;
}

export async function updateOrderDetails(
  orderId: string,
  patch: Partial<{
    tracking_number: string | null;
    notes_ar: string | null;
  }>,
): Promise<void> {
  const { error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", orderId);
  if (error) throw error;
}

export async function deleteOrder(orderId: string): Promise<void> {
  const { error } = await supabase.from("orders").delete().eq("id", orderId);
  if (error) throw error;
}

// ---------- Support chat (admin side) ----------

export async function adminFetchConversations(): Promise<
  SupportConversation[]
> {
  const { data, error } = await supabase
    .from("support_conversations")
    .select("*")
    .in("status", ["queued", "agent"])
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data || []) as SupportConversation[];
}

export async function adminFetchMessages(
  conversationId: string,
): Promise<SupportMessage[]> {
  const { data, error } = await supabase
    .from("support_messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data || []) as SupportMessage[];
}

export async function adminSendReply(
  conversationId: string,
  content: string,
  agentName: string,
): Promise<void> {
  const { error: msgError } = await supabase.from("support_messages").insert({
    conversation_id: conversationId,
    sender_type: "agent",
    content_ar: content,
  });
  if (msgError) throw msgError;
  const { error: convError } = await supabase
    .from("support_conversations")
    .update({
      status: "agent",
      agent_name: agentName,
      agent_status: "online",
      last_seen_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", conversationId);
  if (convError) throw convError;
}

export async function adminCloseConversation(
  conversationId: string,
): Promise<void> {
  const { error } = await supabase
    .from("support_conversations")
    .update({
      status: "closed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", conversationId);
  if (error) throw error;
}

export function subscribeToNewConversationActivity(onChange: () => void) {
  const channel = supabase
    .channel("admin-support-activity")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "support_conversations" },
      onChange,
    )
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "support_messages" },
      onChange,
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

// ---------- Social links ----------

export async function adminFetchSocialLinks(): Promise<SocialLink[]> {
  const { data, error } = await supabase
    .from("social_links")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return (data || []) as SocialLink[];
}

export async function updateSocialLink(id: string, url: string): Promise<void> {
  const { error } = await supabase
    .from("social_links")
    .update({ url })
    .eq("id", id);
  if (error) throw error;
}

export async function createSocialLink(l: {
  platform: string;
  label_ar: string;
  url: string;
}): Promise<void> {
  const { error } = await supabase.from("social_links").insert(l);
  if (error) throw error;
}

export async function deleteSocialLink(id: string): Promise<void> {
  const { error } = await supabase.from("social_links").delete().eq("id", id);
  if (error) throw error;
}
