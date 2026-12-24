export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string;
          due_at: string;
          id: string;
          published_at: string | null;
          title: string;
          unit_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          due_at: string;
          id?: string;
          published_at?: string | null;
          title: string;
          unit_id: string;
        };
        Update: {
          created_at?: string;
          due_at?: string;
          id?: string;
          published_at?: string | null;
          title?: string;
          unit_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activities_unit_id_fkey";
            columns: ["unit_id"];
            isOneToOne: false;
            referencedRelation: "units";
            referencedColumns: ["id"];
          },
        ];
      };
      activity_answers: {
        Row: {
          answer: Json;
          explanation: string | null;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          answer: Json;
          explanation?: string | null;
          question_id: string;
        };
        Update: {
          answer?: Json;
          explanation?: string | null;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activity_answers_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: true;
            referencedRelation: "activity_questions";
            referencedColumns: ["id"];
          },
        ];
      };
      activity_attempts: {
        Row: {
          activity_id: string;
          answers: Json;
          results: Json;
          score: number;
          student_id: string;
          submitted_at: string;
          total: number;
        };
        ComputedFields: never;
        Insert: {
          activity_id: string;
          answers: Json;
          results: Json;
          score: number;
          student_id: string;
          submitted_at?: string;
          total: number;
        };
        Update: {
          activity_id?: string;
          answers?: Json;
          results?: Json;
          score?: number;
          student_id?: string;
          submitted_at?: string;
          total?: number;
        };
        Relationships: [
          {
            foreignKeyName: "activity_attempts_activity_id_fkey";
            columns: ["activity_id"];
            isOneToOne: false;
            referencedRelation: "activities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "activity_attempts_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      activity_passages: {
        Row: {
          activity_id: string;
          body: string;
          id: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          activity_id: string;
          body: string;
          id?: string;
          title: string;
        };
        Update: {
          activity_id?: string;
          body?: string;
          id?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activity_passages_activity_id_fkey";
            columns: ["activity_id"];
            isOneToOne: false;
            referencedRelation: "activities";
            referencedColumns: ["id"];
          },
        ];
      };
      activity_questions: {
        Row: {
          activity_id: string;
          content: Json;
          id: string;
          kind: Database["public"]["Enums"]["question_kind"];
          passage_id: string | null;
          position: number;
          prompt: string;
        };
        ComputedFields: never;
        Insert: {
          activity_id: string;
          content?: Json;
          id?: string;
          kind: Database["public"]["Enums"]["question_kind"];
          passage_id?: string | null;
          position: number;
          prompt: string;
        };
        Update: {
          activity_id?: string;
          content?: Json;
          id?: string;
          kind?: Database["public"]["Enums"]["question_kind"];
          passage_id?: string | null;
          position?: number;
          prompt?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activity_questions_activity_id_fkey";
            columns: ["activity_id"];
            isOneToOne: false;
            referencedRelation: "activities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "activity_questions_passage_id_fkey";
            columns: ["passage_id"];
            isOneToOne: false;
            referencedRelation: "activity_passages";
            referencedColumns: ["id"];
          },
        ];
      };
      assignments: {
        Row: {
          created_at: string;
          due_at: string;
          file_name: string | null;
          file_path: string | null;
          id: string;
          instructions: string | null;
          title: string;
          unit_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          due_at: string;
          file_name?: string | null;
          file_path?: string | null;
          id?: string;
          instructions?: string | null;
          title: string;
          unit_id: string;
        };
        Update: {
          created_at?: string;
          due_at?: string;
          file_name?: string | null;
          file_path?: string | null;
          id?: string;
          instructions?: string | null;
          title?: string;
          unit_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "assignments_unit_id_fkey";
            columns: ["unit_id"];
            isOneToOne: false;
            referencedRelation: "units";
            referencedColumns: ["id"];
          },
        ];
      };
      contents: {
        Row: {
          body: string | null;
          created_at: string;
          file_name: string | null;
          file_path: string | null;
          id: string;
          kind: Database["public"]["Enums"]["content_kind"];
          title: string;
          unit_id: string;
          url: string | null;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          created_at?: string;
          file_name?: string | null;
          file_path?: string | null;
          id?: string;
          kind: Database["public"]["Enums"]["content_kind"];
          title: string;
          unit_id: string;
          url?: string | null;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          file_name?: string | null;
          file_path?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["content_kind"];
          title?: string;
          unit_id?: string;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "contents_unit_id_fkey";
            columns: ["unit_id"];
            isOneToOne: false;
            referencedRelation: "units";
            referencedColumns: ["id"];
          },
        ];
      };
      courses: {
        Row: {
          created_at: string;
          grade: string;
          id: string;
          join_code: string;
          name: string;
          subject_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          grade: string;
          id?: string;
          join_code?: string;
          name: string;
          subject_id: string;
        };
        Update: {
          created_at?: string;
          grade?: string;
          id?: string;
          join_code?: string;
          name?: string;
          subject_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "courses_subject_id_fkey";
            columns: ["subject_id"];
            isOneToOne: false;
            referencedRelation: "subjects";
            referencedColumns: ["id"];
          },
        ];
      };
      enrollments: {
        Row: {
          course_id: string;
          created_at: string;
          student_id: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          created_at?: string;
          student_id: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          student_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      grades: {
        Row: {
          name: string;
          number: number;
        };
        ComputedFields: never;
        Insert: {
          name: string;
          number: number;
        };
        Update: {
          name?: string;
          number?: number;
        };
        Relationships: [];
      };
      learning_areas: {
        Row: {
          code: string;
          first_grade: number;
          last_grade: number;
          name: string;
          position: number;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          first_grade?: number;
          last_grade?: number;
          name: string;
          position: number;
        };
        Update: {
          code?: string;
          first_grade?: number;
          last_grade?: number;
          name?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "learning_areas_first_grade_fkey";
            columns: ["first_grade"];
            isOneToOne: false;
            referencedRelation: "grades";
            referencedColumns: ["number"];
          },
          {
            foreignKeyName: "learning_areas_last_grade_fkey";
            columns: ["last_grade"];
            isOneToOne: false;
            referencedRelation: "grades";
            referencedColumns: ["number"];
          },
        ];
      };
      learning_objectives: {
        Row: {
          area_code: string;
          code: string;
          description: string;
          grade: number;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          area_code: string;
          code: string;
          description: string;
          grade: number;
          id?: string;
        };
        Update: {
          area_code?: string;
          code?: string;
          description?: string;
          grade?: number;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "learning_objectives_area_code_fkey";
            columns: ["area_code"];
            isOneToOne: false;
            referencedRelation: "learning_areas";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "learning_objectives_grade_fkey";
            columns: ["grade"];
            isOneToOne: false;
            referencedRelation: "grades";
            referencedColumns: ["number"];
          },
        ];
      };
      passages: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          source: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          source?: string;
          title: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          source?: string;
          title?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          is_reviewer: boolean;
          role: Database["public"]["Enums"]["user_role"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name: string;
          id: string;
          is_reviewer?: boolean;
          role: Database["public"]["Enums"]["user_role"];
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          is_reviewer?: boolean;
          role?: Database["public"]["Enums"]["user_role"];
        };
        Relationships: [];
      };
      question_answers: {
        Row: {
          answer: Json;
          explanation: string | null;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          answer: Json;
          explanation?: string | null;
          question_id: string;
        };
        Update: {
          answer?: Json;
          explanation?: string | null;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "question_answers_question_id_fkey";
            columns: ["question_id"];
            isOneToOne: true;
            referencedRelation: "questions";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          area_code: string;
          content: Json;
          created_at: string;
          difficulty: number;
          grade: number;
          id: string;
          kind: Database["public"]["Enums"]["question_kind"];
          made_by_ai: boolean;
          objective_id: string | null;
          passage_id: string | null;
          prompt: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
          skill_id: string | null;
          status: Database["public"]["Enums"]["question_status"];
        };
        ComputedFields: never;
        Insert: {
          area_code: string;
          content?: Json;
          created_at?: string;
          difficulty?: number;
          grade: number;
          id?: string;
          kind: Database["public"]["Enums"]["question_kind"];
          made_by_ai?: boolean;
          objective_id?: string | null;
          passage_id?: string | null;
          prompt: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          skill_id?: string | null;
          status?: Database["public"]["Enums"]["question_status"];
        };
        Update: {
          area_code?: string;
          content?: Json;
          created_at?: string;
          difficulty?: number;
          grade?: number;
          id?: string;
          kind?: Database["public"]["Enums"]["question_kind"];
          made_by_ai?: boolean;
          objective_id?: string | null;
          passage_id?: string | null;
          prompt?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          skill_id?: string | null;
          status?: Database["public"]["Enums"]["question_status"];
        };
        Relationships: [
          {
            foreignKeyName: "questions_area_code_fkey";
            columns: ["area_code"];
            isOneToOne: false;
            referencedRelation: "learning_areas";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "questions_grade_fkey";
            columns: ["grade"];
            isOneToOne: false;
            referencedRelation: "grades";
            referencedColumns: ["number"];
          },
          {
            foreignKeyName: "questions_objective_id_fkey";
            columns: ["objective_id"];
            isOneToOne: false;
            referencedRelation: "learning_objectives";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "questions_passage_id_fkey";
            columns: ["passage_id"];
            isOneToOne: false;
            referencedRelation: "passages";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "questions_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "questions_skill_id_area_code_fkey";
            columns: ["skill_id", "area_code"];
            isOneToOne: false;
            referencedRelation: "skills";
            referencedColumns: ["id", "area_code"];
          },
        ];
      };
      skills: {
        Row: {
          area_code: string;
          first_grade: number;
          id: string;
          last_grade: number;
          name: string;
          position: number;
        };
        ComputedFields: never;
        Insert: {
          area_code: string;
          first_grade: number;
          id?: string;
          last_grade: number;
          name: string;
          position: number;
        };
        Update: {
          area_code?: string;
          first_grade?: number;
          id?: string;
          last_grade?: number;
          name?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: "skills_area_code_fkey";
            columns: ["area_code"];
            isOneToOne: false;
            referencedRelation: "learning_areas";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "skills_first_grade_fkey";
            columns: ["first_grade"];
            isOneToOne: false;
            referencedRelation: "grades";
            referencedColumns: ["number"];
          },
          {
            foreignKeyName: "skills_last_grade_fkey";
            columns: ["last_grade"];
            isOneToOne: false;
            referencedRelation: "grades";
            referencedColumns: ["number"];
          },
        ];
      };
      subjects: {
        Row: {
          area_code: string | null;
          color: Database["public"]["Enums"]["subject_color"];
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          teacher_id: string;
        };
        ComputedFields: never;
        Insert: {
          area_code?: string | null;
          color?: Database["public"]["Enums"]["subject_color"];
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          teacher_id: string;
        };
        Update: {
          area_code?: string | null;
          color?: Database["public"]["Enums"]["subject_color"];
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          teacher_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subjects_area_code_fkey";
            columns: ["area_code"];
            isOneToOne: false;
            referencedRelation: "learning_areas";
            referencedColumns: ["code"];
          },
          {
            foreignKeyName: "subjects_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      submissions: {
        Row: {
          assignment_id: string;
          body: string;
          feedback: string | null;
          grade: number | null;
          graded_at: string | null;
          id: string;
          student_id: string;
          submitted_at: string;
        };
        ComputedFields: never;
        Insert: {
          assignment_id: string;
          body: string;
          feedback?: string | null;
          grade?: number | null;
          graded_at?: string | null;
          id?: string;
          student_id: string;
          submitted_at?: string;
        };
        Update: {
          assignment_id?: string;
          body?: string;
          feedback?: string | null;
          grade?: number | null;
          graded_at?: string | null;
          id?: string;
          student_id?: string;
          submitted_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey";
            columns: ["assignment_id"];
            isOneToOne: false;
            referencedRelation: "assignments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "submissions_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      units: {
        Row: {
          course_id: string;
          created_at: string;
          id: string;
          position: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          created_at?: string;
          id?: string;
          position?: number;
          title: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          id?: string;
          position?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "units_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_activity_questions: {
        Args: { items: Json; passage: Json; target_activity: string };
        Returns: number;
      };
      add_ai_questions: {
        Args: {
          items: Json;
          passage: Json;
          target_difficulty: number;
          target_grade: number;
          target_skill: string;
        };
        Returns: number;
      };
      generate_join_code: { Args: Record<PropertyKey, never>; Returns: string };
      is_enrolled: { Args: { target_course: string }; Returns: boolean };
      is_enrolled_in_subject: {
        Args: { target_subject: string };
        Returns: boolean;
      };
      is_enrolled_in_unit: { Args: { target_unit: string }; Returns: boolean };
      is_reviewer: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_valid_question: {
        Args: {
          answer: Json;
          content: Json;
          kind: Database["public"]["Enums"]["question_kind"];
          prompt: string;
        };
        Returns: boolean;
      };
      can_see_activity: { Args: { target_activity: string }; Returns: boolean };
      join_course: { Args: { code: string }; Returns: string };
      save_activity_question: {
        Args: {
          new_answer: Json;
          new_content: Json;
          new_explanation: string;
          new_prompt: string;
          target: string;
        };
        Returns: undefined;
      };
      submit_activity: {
        Args: { given: Json; target_activity: string };
        Returns: undefined;
      };
      teaches_activity: { Args: { target_activity: string }; Returns: boolean };
      review_question: {
        Args: {
          new_answer: Json;
          new_content: Json;
          new_difficulty: number;
          new_explanation: string;
          new_prompt: string;
          new_status: Database["public"]["Enums"]["question_status"];
          target: string;
        };
        Returns: undefined;
      };
      teaches_assignment: {
        Args: { target_assignment: string };
        Returns: boolean;
      };
      teaches_course: { Args: { target_course: string }; Returns: boolean };
      teaches_student: { Args: { target_student: string }; Returns: boolean };
      teaches_unit: { Args: { target_unit: string }; Returns: boolean };
      unit_of_file: { Args: { file_path: string }; Returns: string };
    };
    Enums: {
      content_kind: "text" | "link" | "video" | "pdf" | "image";
      question_kind: "choice" | "fill" | "match";
      question_status: "draft" | "approved" | "discarded";
      subject_color:
        | "blue"
        | "coral"
        | "purple"
        | "green"
        | "pink"
        | "teal"
        | "orange"
        | "lime";
      user_role: "teacher" | "student";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      content_kind: ["text", "link", "video", "pdf", "image"],
      question_kind: ["choice", "fill", "match"],
      question_status: ["draft", "approved", "discarded"],
      subject_color: [
        "blue",
        "coral",
        "purple",
        "green",
        "pink",
        "teal",
        "orange",
        "lime",
      ],
      user_role: ["teacher", "student"],
    },
  },
} as const;
