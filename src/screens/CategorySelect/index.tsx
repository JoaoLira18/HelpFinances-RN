
import { FlatList } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from "../../components/Form/Button";

import { Icon } from "@/src/components/icon";
import { RFValue } from "react-native-responsive-fontsize";
import { categories } from '../../utils/categories';
import {
    Category,
    Container,
    Footer,
    Header,
    Name,
    Separator,
    Title
} from "./styles";

interface Category {
    key: string;
    name: string;
}

interface Props {
    category: Category;
    transactionType: 'negative' | 'positive'
    setCategory: (category: Category) => void;
    closeSelectCategory: () => void;
}

export function CategorySelect({
    category,
    setCategory,
    transactionType,
    closeSelectCategory,
}: Props) {

    const insets = useSafeAreaInsets();

    function handleCategorySelect(category: Category) {
        setCategory(category)
    }

    return (
        <Container>
            <Header style={{ paddingTop: insets.top }}>
                <Title>Categoria</Title>
            </Header>

            <FlatList
                data={categories}
                keyExtractor={(item) => item.key}
                renderItem={({ item }) => {
                    if (!item.income && transactionType === 'negative') {
                        return <>
                            <Category
                                onPress={() => handleCategorySelect(item)}
                                isActive={category.key === item.key}
                            >
                                <Icon name={item.icon} lib={item.lib} size={RFValue(20)} style={{ marginRight: 10 }} />
                                <Name>{item.name}</Name>
                            </Category>
                            <Separator />
                        </>
                    }
                    if (item.income && transactionType === 'positive') {
                        return <>
                            <Category
                                onPress={() => handleCategorySelect(item)}
                                isActive={category.key === item.key}
                            >
                                <Icon name={item.icon} lib={item.lib} size={RFValue(20)} style={{ marginRight: 10 }} />
                                <Name>{item.name}</Name>
                            </Category>
                            <Separator />
                        </>
                    }
                    return <></>
                }}
            />

            <Footer style={{ paddingBottom: insets.bottom + 15 }}>
                <Button
                    title="Selecionar"
                    onPress={closeSelectCategory}
                />
            </Footer>

        </Container>
    )
}