import mongoose, { Schema, type Document } from 'mongoose';

export interface IContactDocument extends Document {
  name: string;
  email: string;
  category: 'support' | 'enterprise' | 'bug' | 'feedback';
  message: string;
  createdAt: Date;
}

const ContactSchema = new Schema<IContactDocument>(
  {
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, maxlength: 200 },
    category: {
      type: String,
      required: true,
      enum: ['support', 'enterprise', 'bug', 'feedback'],
    },
    message: { type: String, required: true, maxlength: 4000 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const ContactModel =
  (mongoose.models.ContactSubmission as mongoose.Model<IContactDocument> | undefined) ||
  mongoose.model<IContactDocument>('ContactSubmission', ContactSchema);
