import theme from "@/src/global/styles/theme";
import React from "react";
import { categories } from '../../utils/categories';
import { Icon } from "../icon";
import {
    Amount,
    Category,
    CategoryName,
    Container,
    Date,
    Footer,
    Header,
    Title,
    TouchableEdit,
} from "./style";

export interface TransactionCardProps {
    id: string;
    type: 'positive' | 'negative';
    name: string;
    amount: string;
    category: string;
    date: string;
}

interface Props {
    data: TransactionCardProps;
    deleteTransaction: (index: string) => void
}

export function TransactionCard({ data, deleteTransaction }: Props) {

    const category = categories.filter(
        item => item.key === data.category
    )[0];

    return (
        <Container>
            <Header>
                <Title>
                    {data.name}
                </Title>
                <TouchableEdit onPress={() => deleteTransaction(data.id)} hitSlop={10}>
                    <Icon lib={"Ionicons"} name={"trash"} customColor={theme.colors.attention} />
                </TouchableEdit>
            </Header>

            <Amount type={data.type}>
                {data.type === 'negative' && '- '}
                {data.amount}
            </Amount>

            <Footer>
                <Category>
                    <Icon name={category.icon} lib={category.lib} />
                    <CategoryName>
                        {category.name}
                    </CategoryName>
                </Category>

                <Date>
                    {data.date}
                </Date>
            </Footer>
        </Container>
    )
}