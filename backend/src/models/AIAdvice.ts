import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IAIAdvice extends Document {
  userId: Types.ObjectId;
  prompt?: string;
  response: string;
  content: string;
  type: string;
  event?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AIAdviceSchema = new Schema<IAIAdvice>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    prompt: {
      type: String,
      trim: true,
    },
    response: {
      type: String,
      required: [true, 'Advice response is required'],
      trim: true,
    },
    content: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      default: 'insight',
      trim: true,
    },
    event: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: any) {
        ret.id = ret._id?.toString();
        ret.userId = ret.userId?.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

AIAdviceSchema.pre('save', function () {
  if (this.response && !this.content) {
    this.content = this.response;
  } else if (this.content && !this.response) {
    this.response = this.content;
  }
});

AIAdviceSchema.index({ userId: 1, createdAt: -1 });

export const AIAdvice: Model<IAIAdvice> =
  mongoose.models.AIAdvice || mongoose.model<IAIAdvice>('AIAdvice', AIAdviceSchema);

export default AIAdvice;
