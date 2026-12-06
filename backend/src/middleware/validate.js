export const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    const errors = {};
    for (const issue of parsed.error.issues) errors[issue.path.join('.') || '_'] = issue.message;
    return res.status(400).json({ error: "Ma'lumotlar noto'g'ri", errors });
  }
  req.body = parsed.data;
  next();
};

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
