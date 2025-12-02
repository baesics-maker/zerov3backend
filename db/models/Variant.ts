export const model = (sequelize: any, DataTypes: any) => {
  sequelize.define(
    "Variant",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      sku: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      storeStock: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      localStock: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      cost: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      storeId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    { timestamps: true, updatedAt: "updated_at", createdAt: "created_at" }
  );
};
