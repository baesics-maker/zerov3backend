export const model = (sequelize: any, DataTypes: any) => {
    sequelize.define(
      "OrderItem",
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        orderId: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        productId: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        quantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
          validate: { min: 1 },
        },
      },
      { timestamps: true, updatedAt: false }
    );
  };
  