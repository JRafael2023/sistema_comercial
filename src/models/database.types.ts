export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      clients: {
        Row: {
          active: boolean;
          address: string | null;
          created_at: string;
          document_number: string;
          document_type: string;
          email: string | null;
          full_name: string;
          id: string;
          phone: string | null;
        };
        Insert: {
          active?: boolean;
          address?: string | null;
          created_at?: string;
          document_number: string;
          document_type?: string;
          email?: string | null;
          full_name: string;
          id?: string;
          phone?: string | null;
        };
        Update: {
          active?: boolean;
          address?: string | null;
          created_at?: string;
          document_number?: string;
          document_type?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          phone?: string | null;
        };
        Relationships: [];
      };
      dispatches: {
        Row: {
          carrier: string | null;
          created_at: string;
          delivery_address: string;
          dispatch_date: string;
          dispatch_number: string;
          id: string;
          invoice_id: string;
          status: string;
          user_id: string;
        };
        Insert: {
          carrier?: string | null;
          created_at?: string;
          delivery_address: string;
          dispatch_date?: string;
          dispatch_number: string;
          id?: string;
          invoice_id: string;
          status?: string;
          user_id: string;
        };
        Update: {
          carrier?: string | null;
          created_at?: string;
          delivery_address?: string;
          dispatch_date?: string;
          dispatch_number?: string;
          id?: string;
          invoice_id?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "dispatches_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "dispatches_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      invoice_details: {
        Row: {
          id: string;
          invoice_id: string;
          product_id: string;
          quantity: number;
          subtotal: number;
          unit_price: number;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          product_id: string;
          quantity: number;
          subtotal: number;
          unit_price: number;
        };
        Update: {
          id?: string;
          invoice_id?: string;
          product_id?: string;
          quantity?: number;
          subtotal?: number;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "invoice_details_invoice_id_fkey";
            columns: ["invoice_id"];
            isOneToOne: false;
            referencedRelation: "invoices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invoice_details_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      invoices: {
        Row: {
          client_id: string;
          created_at: string;
          id: string;
          invoice_date: string;
          invoice_number: string;
          status: string;
          subtotal: number;
          tax: number;
          total: number;
          user_id: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          id?: string;
          invoice_date?: string;
          invoice_number: string;
          status?: string;
          subtotal?: number;
          tax?: number;
          total?: number;
          user_id: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          id?: string;
          invoice_date?: string;
          invoice_number?: string;
          status?: string;
          subtotal?: number;
          tax?: number;
          total?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invoices_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          active: boolean;
          code: string;
          created_at: string;
          description: string | null;
          id: string;
          image_url: string | null;
          name: string;
          purchase_price: number;
          sale_price: number;
          stock: number;
        };
        Insert: {
          active?: boolean;
          code: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          name: string;
          purchase_price?: number;
          sale_price?: number;
          stock?: number;
        };
        Update: {
          active?: boolean;
          code?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          name?: string;
          purchase_price?: number;
          sale_price?: number;
          stock?: number;
        };
        Relationships: [];
      };
      purchase_order_details: {
        Row: {
          id: string;
          product_id: string;
          purchase_order_id: string;
          quantity: number;
          subtotal: number;
          unit_price: number;
        };
        Insert: {
          id?: string;
          product_id: string;
          purchase_order_id: string;
          quantity: number;
          subtotal: number;
          unit_price: number;
        };
        Update: {
          id?: string;
          product_id?: string;
          purchase_order_id?: string;
          quantity?: number;
          subtotal?: number;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "purchase_order_details_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_order_details_purchase_order_id_fkey";
            columns: ["purchase_order_id"];
            isOneToOne: false;
            referencedRelation: "purchase_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      purchase_orders: {
        Row: {
          created_at: string;
          id: string;
          notes: string | null;
          order_date: string;
          order_number: string;
          status: string;
          supplier_id: string;
          total: number;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          order_date?: string;
          order_number: string;
          status?: string;
          supplier_id: string;
          total?: number;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          order_date?: string;
          order_number?: string;
          status?: string;
          supplier_id?: string;
          total?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey";
            columns: ["supplier_id"];
            isOneToOne: false;
            referencedRelation: "suppliers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      reception_details: {
        Row: {
          id: string;
          product_id: string;
          quantity_received: number;
          reception_id: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          quantity_received: number;
          reception_id: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          quantity_received?: number;
          reception_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reception_details_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reception_details_reception_id_fkey";
            columns: ["reception_id"];
            isOneToOne: false;
            referencedRelation: "receptions";
            referencedColumns: ["id"];
          },
        ];
      };
      receptions: {
        Row: {
          created_at: string;
          id: string;
          notes: string | null;
          purchase_order_id: string;
          reception_date: string;
          reception_number: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          purchase_order_id: string;
          reception_date?: string;
          reception_number: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          purchase_order_id?: string;
          reception_date?: string;
          reception_number?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "receptions_purchase_order_id_fkey";
            columns: ["purchase_order_id"];
            isOneToOne: false;
            referencedRelation: "purchase_orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "receptions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      stock_movements: {
        Row: {
          created_at: string;
          id: string;
          movement_type: string;
          product_id: string;
          quantity: number;
          reference_id: string | null;
          reference_type: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          movement_type: string;
          product_id: string;
          quantity: number;
          reference_id?: string | null;
          reference_type?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          movement_type?: string;
          product_id?: string;
          quantity?: number;
          reference_id?: string | null;
          reference_type?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      suppliers: {
        Row: {
          active: boolean;
          address: string | null;
          business_name: string;
          created_at: string;
          document_number: string;
          document_type: string;
          email: string | null;
          id: string;
          phone: string | null;
        };
        Insert: {
          active?: boolean;
          address?: string | null;
          business_name: string;
          created_at?: string;
          document_number: string;
          document_type?: string;
          email?: string | null;
          id?: string;
          phone?: string | null;
        };
        Update: {
          active?: boolean;
          address?: string | null;
          business_name?: string;
          created_at?: string;
          document_number?: string;
          document_type?: string;
          email?: string | null;
          id?: string;
          phone?: string | null;
        };
        Relationships: [];
      };
      users: {
        Row: {
          active: boolean;
          created_at: string;
          email: string;
          first_name: string;
          id: string;
          last_name: string;
          role: string;
        };
        Insert: {
          active?: boolean;
          created_at?: string;
          email: string;
          first_name: string;
          id: string;
          last_name: string;
          role: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          email?: string;
          first_name?: string;
          id?: string;
          last_name?: string;
          role?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      receive_purchase_order: {
        Args: {
          p_order_id: string;
          p_reception_number: string;
          p_notes: string | null;
          p_items: Json;
        };
        Returns: string;
      };
      dispatch_invoice: {
        Args: {
          p_invoice_id: string;
          p_dispatch_number: string;
          p_delivery_address: string;
          p_carrier: string | null;
        };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
